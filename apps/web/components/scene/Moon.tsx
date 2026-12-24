import { useId } from 'react';
import { moonPath } from '../../lib/moon';

/** Ay yüzeyindeki lekeler; aydınlık yüzle birlikte kırpılır. */
export const MOON_MARKS =
  'M-18-20A11 9 0 1 0-17.9-20ZM12-2A14 11 0 1 0 12.1-2ZM-14 18A8 7 0 1 0-13.9 18ZM22-26A6 5 0 1 0 22.1-26ZM8 28A5 4 0 1 0 8.1 28Z';

/** Verilen evredeki ay. Karanlık yüz de belli belirsiz görünür. */
export default function Moon({
  phase,
  className = '',
  label,
}: {
  phase: number;
  className?: string;
  label?: string;
}) {
  const clip = useId();
  const lit = moonPath(phase, 50);
  return (
    <svg
      viewBox="-52 -52 104 104"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <clipPath id={clip}>
        <path d={lit} />
      </clipPath>
      <circle r="50" fill="#1C2A73" />
      <g clipPath={`url(#${clip})`}>
        <circle r="50" fill="#FFDF8A" />
        <path d={MOON_MARKS} fill="#EFC25F" fillOpacity=".7" />
      </g>
    </svg>
  );
}
