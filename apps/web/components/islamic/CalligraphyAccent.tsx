/**
 * Decorative Islamic calligraphy accents
 */
export default function CalligraphyAccent({
  variant = 'divider',
  className = '',
}: {
  variant?: 'divider' | 'bismillah' | 'corner';
  className?: string;
}) {
  if (variant === 'divider') {
    return (
      <svg
        className={className}
        viewBox="0 0 100 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M10 10 L45 10 M55 10 L90 10"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <path d="M50 5 L55 10 L50 15 L45 10 Z" fill="currentColor" />
        <circle cx="50" cy="10" r="2" fill="currentColor" />
        <circle cx="10" cy="10" r="1.5" fill="currentColor" />
        <circle cx="90" cy="10" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  if (variant === 'corner') {
    return (
      <svg
        className={className}
        viewBox="0 0 50 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M5 5 L45 5 L45 10 L10 10 L10 45 L5 45 Z" fill="currentColor" />
        <path
          d="M15 15 L35 15 L35 20 L20 20 L20 35 L15 35 Z"
          fill="currentColor"
          opacity="0.6"
        />
        <circle cx="25" cy="25" r="3" fill="currentColor" opacity="0.3" />
      </svg>
    );
  }

  return (
    <span
      lang="ar"
      dir="rtl"
      aria-hidden="true"
      className={`font-amiri text-center ${className}`}
    >
      بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ
    </span>
  );
}
