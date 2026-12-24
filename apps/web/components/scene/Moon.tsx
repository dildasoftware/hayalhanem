import { moonPath } from '../../lib/moon';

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
  return (
    <svg
      viewBox="-52 -52 104 104"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle r="50" fill="#1C2A73" />
      <path d={moonPath(phase, 50)} fill="#FFDF8A" />
    </svg>
  );
}
