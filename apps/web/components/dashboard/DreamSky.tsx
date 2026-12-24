'use client';

import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { daysBetween, toHijri, type Dream } from '@hayalhanem/shared';
import { formatDate } from '../../lib/date';
import { phaseName, phaseOf } from '../../lib/moon';
import Landscape from '../scene/Landscape';
import Moon from '../scene/Moon';
import Stars from '../scene/Stars';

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

function StarShape({ bright }: { bright: boolean }) {
  return (
    <svg
      viewBox="-20 -20 40 40"
      aria-hidden="true"
      className={bright ? 'h-12 w-12' : 'h-9 w-9'}
    >
      <circle r="18" fill="#F6B93B" opacity={bright ? 0.35 : 0.18} />
      <path
        d="M0-14L3-3L14 0L3 3L0 14L-3 3L-14 0L-3-3Z"
        fill={bright ? '#F6B93B' : '#FFF3D0'}
      />
    </svg>
  );
}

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
  const reduced = useReducedMotion();
  const stars = [...active]
    .sort((a, b) => (a.next_remind_at ?? '').localeCompare(b.next_remind_at ?? ''))
    .map((dream, i) => {
      const day = (dream.next_remind_at ?? dream.created_at).slice(0, 10);
      const x = xOf(daysBetween(today, day));
      const y = HEIGHTS[i % HEIGHTS.length];
      // Sağda ev var: oradaki yıldızlar çatının üstünde kalsın
      return { dream, x, y: x > 55 ? y * 0.2 : y };
    });
  const crowded = stars.length > 6;

  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-gece to-[#2F4FBE]">
      <Stars className="opacity-60" />
      <Moon
        phase={phaseOf(today)}
        label={`Bu gece ay: ${phaseName(phaseOf(today))}, ${toHijri(today).label}`}
        className="absolute right-5 top-24 h-14 w-14 md:right-[6%] md:h-24 md:w-24"
      />
      <Landscape className="h-[28%] md:h-[36%]" />

      <div className="absolute inset-x-0 bottom-[32%] top-[45%] md:bottom-[38%] md:top-[40%]">
        <ul aria-label="Göğündeki hayaller">
          {stars.map(({ dream, x, y }, i) => (
            <motion.li
              key={dream.id}
              className="absolute"
              style={{ left: `${x}%`, top: `${y}%` }}
              initial={reduced ? false : { y: 260, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                duration: 1.6,
                delay: 0.15 + i * 0.12,
                ease: [0.2, 0.7, 0.2, 1],
              }}
            >
              <Link
                href={`/hayal/${dream.id}`}
                className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                aria-label={`${dream.title}${dream.next_remind_at ? `, ${formatDate(dream.next_remind_at)} günü dönecek` : ''}`}
              >
                <span className="transition-transform duration-300 group-hover:scale-125 group-focus-visible:scale-125">
                  <StarShape bright={false} />
                </span>
                <span
                  className={`line-clamp-2 w-max max-w-[6.5rem] rounded bg-gece/60 px-2 text-center text-base leading-snug md:max-w-[12rem] md:text-lg ${crowded ? 'opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100' : ''}`}
                >
                  {dream.title}
                </span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>

      {fulfilled.length > 0 && (
        <ul
          aria-label="Gerçekleşen hayaller"
          className="absolute right-[4%] top-[33%] hidden w-40 flex-wrap justify-end md:flex"
        >
          {fulfilled.slice(0, 9).map((d) => (
            <li key={d.id}>
              <Link
                href={`/hayal/${d.id}`}
                aria-label={`${d.title}, gerçekleşti`}
                title={d.title}
                className="block transition-transform hover:scale-125"
              >
                <StarShape bright />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {stars.length > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-[5%] hidden text-lg text-white md:block"
        >
          <span className="absolute left-[4%]">Bugün</span>
          {TICKS.map((t) => (
            <span
              key={t.days}
              className="absolute -translate-x-1/2"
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
