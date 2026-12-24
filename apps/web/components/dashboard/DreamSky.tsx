'use client';

import { useCallback, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { daysBetween, toHijri, type Dream } from '@hayalhanem/shared';
import { formatDate } from '../../lib/date';
import { phaseName, phaseOf } from '../../lib/moon';
import StarShape from '../scene/StarShape';
import World, { type SkyLight } from '../world/World';

const TICKS = [
  { days: 30, label: '1 ay' },
  { days: 91, label: '3 ay' },
  { days: 182, label: '6 ay' },
  { days: 365, label: '1 yıl' },
];
/** Yakın tarihler sıkışmasın diye karekök ölçek; soldan sağa bugünden bir yıl sonraya */
const xOf = (days: number) => 6 + Math.sqrt(Math.min(Math.max(days, 0), 365) / 365) * 76;
/** Yan yana düşen yıldızların adları çakışmasın diye sırayla farklı yükseklik */
const HEIGHTS = [55, 5, 85, 30, 70, 15];

/**
 * Kullanıcının kendi göğü. Her yıldız bir hayal: ne kadar soldaysa o kadar yakında döner.
 * Gerçekleşenler safran renginde, solda evin üstünde yanar.
 */
export default function DreamSky({
  today,
  active,
  fulfilled,
}: {
  today: string;
  active: Dream[];
  fulfilled: Dream[];
}) {
  const [live, setLive] = useState(false);
  const narrow = useMemo(() => window.innerWidth < 768, []);
  const nodes = useRef(new Map<string, HTMLLIElement>());

  const stars = useMemo(
    () =>
      [...active]
        .sort((a, b) => (a.next_remind_at ?? '').localeCompare(b.next_remind_at ?? ''))
        .map((dream, i) => {
          const day = (dream.next_remind_at ?? dream.created_at).slice(0, 10);
          const x = xOf(daysBetween(today, day));
          const h = HEIGHTS[i % HEIGHTS.length] / 100;
          // Geniş ekranda sağda ev var: oradaki ışıklar çatının üstünde kalsın
          const y = narrow ? 0.44 + h * 0.16 : x > 44 ? 0.3 + h * 0.2 : 0.5 + h * 0.12;
          return { dream, x: x / 100, y };
        }),
    [active, narrow, today],
  );
  const done = useMemo(
    () =>
      narrow
        ? []
        : fulfilled.slice(0, 9).map((dream, i) => ({
            dream,
            x: 0.94 - (i % 3) * 0.055 + (Math.floor(i / 3) % 2) * 0.02,
            y: 0.2 + Math.floor(i / 3) * 0.07,
          })),
    [fulfilled, narrow],
  );
  const lights = useMemo<SkyLight[]>(
    () => [
      ...stars.map((s) => ({ id: s.dream.id, x: s.x, y: s.y })),
      ...done.map((s) => ({ id: s.dream.id, x: s.x, y: s.y, bright: true })),
    ],
    [stars, done],
  );
  // Etiketler suyun üstünde salınan ışıklarla birlikte hareket eder
  const follow = useCallback((id: string, x: number, y: number) => {
    const el = nodes.current.get(id);
    if (el) el.style.translate = `${x * 100}cqw ${y * 100}cqh`;
  }, []);
  const register = (id: string) => (el: HTMLLIElement | null) => {
    if (el) nodes.current.set(id, el);
    else nodes.current.delete(id);
  };
  const crowded = stars.length > 6;

  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <World view="gok" lights={lights} onLight={follow} onLive={setLive} />
      <div className="perde pointer-events-none absolute inset-0" />
      <p className="sr-only">
        Bu gece ay: {phaseName(phaseOf(today))}, {toHijri(today).label}
      </p>

      <ul aria-label="Göğündeki hayaller">
        {stars.map(({ dream, x, y }) => (
          <li
            key={dream.id}
            ref={register(dream.id)}
            className="absolute left-0 top-0"
            style={{ translate: `${x * 100}cqw ${y * 100}cqh` }}
          >
            <Link
              href={`/hayal/${dream.id}`}
              className="group absolute flex -translate-x-1/2 -translate-y-[1.375rem] flex-col items-center"
              aria-label={`${dream.title}${dream.next_remind_at ? `, ${formatDate(dream.next_remind_at)} günü dönecek` : ''}`}
            >
              <span className={live ? 'block h-11 w-11' : ''}>
                {!live && <StarShape />}
              </span>
              <span
                className={`-mt-1 line-clamp-2 w-max max-w-[7rem] rounded bg-gece/55 px-2 text-center text-base leading-snug backdrop-blur-sm group-hover:bg-gece/85 md:max-w-[12rem] md:text-lg ${crowded ? 'opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}
              >
                {dream.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {done.length > 0 && (
        <ul aria-label="Gerçekleşen hayaller">
          {done.map(({ dream, x, y }) => (
            <li
              key={dream.id}
              ref={register(dream.id)}
              className="absolute left-0 top-0"
              style={{ translate: `${x * 100}cqw ${y * 100}cqh` }}
            >
              <Link
                href={`/hayal/${dream.id}`}
                aria-label={`${dream.title}, gerçekleşti`}
                title={dream.title}
                className="absolute block h-14 w-14 -translate-x-1/2 -translate-y-1/2"
              >
                {!live && <StarShape bright />}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {stars.length > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 hidden h-16 bg-gradient-to-t from-gece/80 to-transparent text-lg font-bold md:block"
        >
          <span className="absolute bottom-3 left-[4%]">Bugün</span>
          {TICKS.map((t) => (
            <span
              key={t.days}
              className="absolute bottom-3 -translate-x-1/2"
              style={{ left: `${xOf(t.days)}%` }}
            >
              {t.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
