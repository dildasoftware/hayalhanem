import type { ReactNode } from 'react';
import type { Season } from '../../lib/seasons';

type Segment = [number, number, number, number, number, number, number, number];

/** Tepe eğrisinin verilen x'teki yüksekliği; çiçekler toprağa tam otursun diye. */
function heightOn(segments: Segment[], x: number): number {
  const s = segments.find((seg) => x <= seg[6]) ?? segments[segments.length - 1];
  const at = (t: number, k: 0 | 1) =>
    (1 - t) ** 3 * s[k] +
    3 * (1 - t) ** 2 * t * s[2 + k] +
    3 * (1 - t) * t * t * s[4 + k] +
    t ** 3 * s[6 + k];
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 18; i++) {
    const mid = (lo + hi) / 2;
    if (at(mid, 0) < x) lo = mid;
    else hi = mid;
  }
  return Number(at(lo, 1).toFixed(1));
}
const NEAR: Segment[] = [
  [0, 664, 220, 606, 460, 616, 700, 650],
  [700, 650, 940, 684, 1200, 612, 1440, 640],
];
const MID: Segment[] = [
  [0, 600, 160, 530, 330, 520, 520, 572],
  [520, 572, 700, 620, 820, 556, 960, 548],
  [960, 548, 1120, 538, 1290, 548, 1440, 588],
];

/** Eşit aralıklı ama dizilmiş görünmeyen yerler */
const spread = (n: number, from = 20, to = 1430) =>
  Array.from({ length: n }, (_, i) => {
    const jitter = Math.sin(i * 12.9898) * 0.5;
    return Math.round(from + ((i + 0.5 + jitter * 0.7) / n) * (to - from));
  });

function Tulip({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 4Q-1-14 0-30" stroke="#0D4A4E" strokeWidth="3" fill="none" />
      <path
        d="M0 2C-12-2-14-14-11-22C-6-14-2-10 0 2ZM0 2C10-1 13-10 12-17C6-12 2-8 0 2Z"
        fill="#137A5F"
      />
      <path
        d="M0-28C-10-30-11-42-8-54C-5-48-3-47 0-58C3-47 5-48 8-54C11-42 10-30 0-28Z"
        fill={color}
      />
    </g>
  );
}

function RoundTree({
  x,
  y,
  s,
  colors,
}: {
  x: number;
  y: number;
  s: number;
  colors: [string, string];
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3 4L-2-30L-14-46L-11-48L0-36L10-50L13-48L3-30L4 4Z" fill="#5B2C3F" />
      <g fill={colors[0]}>
        <circle cx="-16" cy="-52" r="17" />
        <circle cx="15" cy="-54" r="18" />
        <circle cx="0" cy="-70" r="20" />
      </g>
      <g fill={colors[1]}>
        <circle cx="-20" cy="-57" r="5" />
        <circle cx="-4" cy="-78" r="6" />
        <circle cx="12" cy="-60" r="5" />
        <circle cx="4" cy="-52" r="4" />
      </g>
    </g>
  );
}

const TULIP_COLORS = ['#C21F3A', '#F6B93B', '#F2B1A6', '#C21F3A', '#FFF3E4'];

/** Mevsimin toprağa kattıkları. Hepsi Landscape'in viewBox'ına göre çizilir. */
export const SEASON_DETAILS: Record<Season, ReactNode> = {
  kis: (
    <>
      {/* Çatıda ve saçakta kar */}
      <path
        d="M984 408L1034 362H1186L1230 408C1222 416 1212 402 1202 410S1182 402 1170 410S1148 404 1136 411S1112 402 1100 410S1076 404 1064 411S1040 402 1028 410S996 416 984 408Z"
        fill="#F4F8FF"
      />
      <path d="M1136 342Q1149 330 1162 342V347H1136Z" fill="#F4F8FF" />
      {/* Servilerin rüzgâra bakan yanında kar */}
      <g fill="#DCE6FA">
        <path d="M1282 408C1270 440 1262 474 1262 500C1270 480 1276 452 1282 408Z" />
        <path d="M930 426C920 454 913 482 913 506C920 488 926 462 930 426Z" />
        <path d="M150 474C142 498 136 520 136 540C142 526 147 504 150 474Z" />
      </g>
      {spread(9).map((x, i) => (
        <path
          key={x}
          d={`M${x - 40} ${heightOn(NEAR, x) + 20}q40 ${-10 - (i % 3) * 3} 86 0`}
          stroke="#B9CBF2"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      ))}
    </>
  ),
  bahar: (
    <>
      {/* Erguvanlar */}
      <RoundTree x={820} y={572} s={0.95} colors={['#D45A8E', '#F2A3C0']} />
      <RoundTree x={1395} y={578} s={0.8} colors={['#D45A8E', '#F2A3C0']} />
      <RoundTree x={430} y={550} s={0.8} colors={['#F2B1A6', '#FFE1DB']} />
      {spread(26).map((x, i) => (
        <Tulip
          key={x}
          x={x}
          y={heightOn(NEAR, x) + 14 + (i % 3) * 14}
          s={0.72 + (i % 4) * 0.12}
          color={TULIP_COLORS[i % TULIP_COLORS.length]}
        />
      ))}
    </>
  ),
  yaz: (
    <>
      {/* Başaklar ve gelincikler */}
      <g stroke="#A8741B" strokeWidth="2.5" strokeLinecap="round" fill="none">
        {spread(70, 0, 1440).map((x, i) => {
          const y = heightOn(NEAR, x) + 6 + (i % 4) * 10;
          const lean = (i % 5) - 2;
          return (
            <path
              key={i}
              d={`M${x} ${y + 10}q${lean} -16 ${lean * 2} -34m0 0l-5 -7m5 7l5 -8m-6 14l-5 -7m6 7l5 -8`}
            />
          );
        })}
      </g>
      {spread(12).map((x, i) => (
        <g key={x} transform={`translate(${x} ${heightOn(NEAR, x) + 4 + (i % 3) * 12})`}>
          <path d="M0 14Q2 0 0-14" stroke="#2C7A62" strokeWidth="2.5" fill="none" />
          <path
            d="M0-12C-12-12-13-24-6-27C-3-22 3-22 6-27C13-24 12-12 0-12Z"
            fill="#C21F3A"
          />
          <circle cy="-16" r="2.5" fill="#14215C" />
        </g>
      ))}
      <RoundTree x={820} y={572} s={1} colors={['#1E6B4C', '#3E9A6B']} />
      <RoundTree x={430} y={550} s={0.8} colors={['#1E6B4C', '#3E9A6B']} />
    </>
  ),
  guz: (
    <>
      <RoundTree x={820} y={572} s={1.05} colors={['#E0862F', '#F6B93B']} />
      <RoundTree x={1395} y={578} s={0.85} colors={['#C2452E', '#E88A4A']} />
      <RoundTree x={430} y={550} s={0.85} colors={['#C2452E', '#F6B93B']} />
      {spread(34).map((x, i) => (
        <path
          key={x}
          d="M0-7C6-6 8 0 0 7C-8 0-6-6 0-7Z"
          transform={`translate(${x} ${heightOn(NEAR, x) + 10 + (i % 4) * 13}) rotate(${i * 47})`}
          fill={['#F6B93B', '#A32A2A', '#FFD98A'][i % 3]}
        />
      ))}
    </>
  ),
};

/** Tepe üstündeki kısa çimen çizgileri; her mevsim görünür. */
export const TUFTS = spread(22).map((x, i) => {
  const y = heightOn(MID, x) + 12 + (i % 3) * 12;
  return `M${x} ${y}q-3 -9 -8 -11M${x} ${y}q0 -10 1 -15M${x} ${y}q3 -9 9 -10`;
});
