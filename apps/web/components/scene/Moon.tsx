import { useId } from 'react';
import { moonPath } from '../../lib/moon';

/** Verilen evredeki ay: gerçek yüzey fotoğrafı, yumuşak gölge sınırı. */
export default function Moon({
  phase,
  className = '',
  label,
}: {
  phase: number;
  className?: string;
  label?: string;
}) {
  const id = useId();
  return (
    <svg
      viewBox="-52 -52 104 104"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
        <clipPath id={`${id}c`}>
          <circle r="50" />
        </clipPath>
        <mask
          id={`${id}m`}
          maskUnits="userSpaceOnUse"
          x="-52"
          y="-52"
          width="104"
          height="104"
        >
          <path d={moonPath(phase, 51)} fill="#fff" filter={`url(#${id}b)`} />
        </mask>
      </defs>
      <circle r="50" fill="#121A38" />
      <g clipPath={`url(#${id}c)`} mask={`url(#${id}m)`}>
        <image href="/dunya/ay-yuz.webp" x="-50.5" y="-50.5" width="101" height="101" />
      </g>
    </svg>
  );
}
