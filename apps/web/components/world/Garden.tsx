'use client';

import { useCallback, useMemo, useRef, useState, type Ref } from 'react';
import Link from 'next/link';
import { TREE_STAGE_LABELS, treeStage } from '@hayalhanem/shared';
import World, { type WorldHandle } from './World';

/** Bahçede yer var olan ağaç sayısı; fazlası sayfadaki listede görünür */
const VISIBLE = 14;

export interface GardenItem {
  id: string;
  title: string;
  /** Hane bahçesinde hayalin sahibi */
  owner?: string;
  done: number;
  fulfilled: boolean;
  created_at: string;
}

/**
 * Her hayali bir ağaç olarak gösteren bahçe. Ağaca dokununca `onPick` çağrılır,
 * verilmemişse hayalin sayfası açılır. `picked` varken kamera o ağaca yaklaşır.
 */
export default function Garden({
  items,
  label,
  onPick,
  picked,
  worldRef,
}: {
  items: GardenItem[];
  label: string;
  onPick?: (id: string) => void;
  picked?: string;
  worldRef?: Ref<WorldHandle>;
}) {
  const [live, setLive] = useState(false);
  const nodes = useRef(new Map<string, HTMLLIElement>());
  const places = useRef(new Map<string, { x: number; y: number; shown: boolean }>());
  const shown = useMemo(
    () =>
      // Eskiden yeniye: ağaçlar ziyaretten ziyarete yerini korur
      [...items].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(-VISIBLE),
    [items],
  );
  const trees = useMemo(
    () => shown.map(({ id, done, fulfilled }) => ({ id, done, fulfilled })),
    [shown],
  );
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
  const crowded = shown.length > 6;
  const target =
    'group absolute flex -translate-x-1/2 -translate-y-full flex-col items-center pb-3';

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <World
        ref={worldRef}
        view={picked ? 'fidan' : 'bahce'}
        trees={trees}
        focus={picked}
        onTree={follow}
        onLive={setLive}
      />
      <div className="perde pointer-events-none absolute inset-0" />
      {/* 3B sahne yoksa ağaçların yeri de yok; hayaller sayfadaki listeden açılır */}
      {live && !picked && (
        <ul aria-label={label}>
          {shown.map((d) => {
            const name = `${d.title}${d.owner ? `, ${d.owner}` : ''}: ${TREE_STAGE_LABELS[treeStage(d.done, d.fulfilled)]}`;
            const body = (
              <>
                <span
                  data-name
                  className={`w-max max-w-[7rem] rounded bg-gece/60 px-2 text-center text-base leading-snug backdrop-blur-sm transition-opacity group-hover:bg-gece/90 group-hover:!opacity-100 group-focus-visible:!opacity-100 group-data-[hidden=true]/ad:opacity-0 md:max-w-[12rem] md:text-lg ${crowded ? 'opacity-0' : ''}`}
                >
                  <span className="line-clamp-2">{d.title}</span>
                  {d.owner && (
                    <span className="block truncate text-safran-acik">{d.owner}</span>
                  )}
                </span>
                {/* Ağacın tepesi de tıklanabilsin */}
                <span className="absolute top-full h-16 w-16 -translate-y-3" />
              </>
            );
            return (
              <li
                key={d.id}
                ref={(el) => {
                  if (el) nodes.current.set(d.id, el);
                  else {
                    nodes.current.delete(d.id);
                    places.current.delete(d.id);
                  }
                }}
                className="group/ad absolute left-0 top-0 hover:z-10"
                style={{ translate: '-100cqw 0' }}
              >
                {onPick ? (
                  <button
                    onClick={() => onPick(d.id)}
                    aria-label={name}
                    className={target}
                  >
                    {body}
                  </button>
                ) : (
                  <Link href={`/hayal/${d.id}`} aria-label={name} className={target}>
                    {body}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
