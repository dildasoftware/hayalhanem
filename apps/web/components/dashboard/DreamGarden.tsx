'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { TREE_STAGE_LABELS, treeStage, type Dream } from '@hayalhanem/shared';
import World, { type GardenTree } from '../world/World';

/** Bahçede yer var olan ağaç sayısı; fazlası defterde listelenir */
const VISIBLE = 14;

export const toTree = (d: Dream): GardenTree => ({
  id: d.id,
  done: d.steps_done,
  fulfilled: d.status === 'fulfilled',
});

/** Kullanıcının bahçesi: her hayal bir ağaç, boyu tamamladığı adımlar kadar. */
export default function DreamGarden({
  active,
  fulfilled,
}: {
  active: Dream[];
  fulfilled: Dream[];
}) {
  const [live, setLive] = useState(false);
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const places = useRef(new Map<string, { x: number; y: number; shown: boolean }>());
  const dreams = useMemo(
    () =>
      [...active, ...fulfilled]
        // Eskiden yeniye: ağaçlar ziyaretten ziyarete yerini korur
        .sort((a, b) => a.created_at.localeCompare(b.created_at))
        .slice(-VISIBLE),
    [active, fulfilled],
  );
  const trees = useMemo(() => dreams.map(toTree), [dreams]);
  const follow = useCallback((id: string, x: number, y: number) => {
    const el = nodes.current.get(id);
    // Kenardaki ağacın adı ekrandan taşmasın
    const edge = window.innerWidth < 768 ? 0.17 : 0.07;
    const at = Math.min(1 - edge, Math.max(edge, x));
    if (!el) return;
    el.style.translate = `${at * 100}cqw ${y * 100}cqh`;
    // Üst üste binen adlardan yalnızca ilki görünür; ağaca dokunmak yine hayali açar
    const name = el.querySelector<HTMLElement>('[data-name]');
    if (!name) return;
    const place = { x: at * window.innerWidth, y: y * window.innerHeight, shown: true };
    for (const [other, p] of places.current) {
      if (other === id) break;
      const mate = nodes.current.get(other)?.querySelector<HTMLElement>('[data-name]');
      if (!mate || !p.shown) continue;
      if (
        Math.abs(p.x - place.x) < (mate.offsetWidth + name.offsetWidth) / 2 + 4 &&
        p.y - mate.offsetHeight < place.y + 4 &&
        place.y - name.offsetHeight < p.y + 4
      )
        place.shown = false;
    }
    places.current.set(id, place);
    el.dataset.hidden = String(!place.shown);
  }, []);
  const crowded = dreams.length > 6;

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <World view="bahce" trees={trees} onTree={follow} onLive={setLive} />
      <div className="perde pointer-events-none absolute inset-0" />
      {/* 3B sahne yoksa ağaçların yeri de yok; hayaller aşağıdaki defterde listelenir */}
      {live && (
        <ul aria-label="Bahçendeki hayaller">
          {dreams.map((d) => (
            <li
              key={d.id}
              ref={(el) => {
                if (el) nodes.current.set(d.id, el);
                else nodes.current.delete(d.id);
              }}
              className="group/ad absolute left-0 top-0 hover:z-10"
              style={{ translate: '-100cqw 0' }}
            >
              <Link
                href={`/hayal/${d.id}`}
                aria-label={`${d.title}: ${TREE_STAGE_LABELS[treeStage(d.steps_done, d.status === 'fulfilled')]}`}
                className="group absolute flex -translate-x-1/2 -translate-y-full flex-col items-center pb-3"
              >
                <span
                  data-name
                  className={`line-clamp-2 w-max max-w-[7rem] rounded bg-gece/60 px-2 text-center text-base leading-snug backdrop-blur-sm group-hover:bg-gece/90 md:max-w-[12rem] md:text-lg transition-opacity group-data-[hidden=true]/ad:opacity-0 group-hover:!opacity-100 group-focus-visible:!opacity-100 ${crowded ? 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}
                >
                  {d.title}
                </span>
                {/* Ağacın tepesi de tıklanabilsin */}
                <span className="absolute top-full h-16 w-16 -translate-y-3" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
