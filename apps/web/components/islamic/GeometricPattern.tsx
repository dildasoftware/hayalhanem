/**
 * Islamic geometric pattern background component
 */
export default function GeometricPattern({
  className = 'absolute inset-0 w-full h-full',
  opacity = 0.05,
  color = 'currentColor',
}: {
  className?: string;
  opacity?: number;
  color?: string;
}) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      height="100%"
      style={{ opacity }}
    >
      <defs>
        <pattern
          id="islamic-pattern"
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <g stroke={color} strokeWidth="1" fill="none">
            {/* 8-point star base */}
            <path d="M40,0 L50,15 L65,15 L65,30 L80,40 L65,50 L65,65 L50,65 L40,80 L30,65 L15,65 L15,50 L0,40 L15,30 L15,15 L30,15 Z" />
            <path d="M40,10 L45,20 L55,25 L45,30 L40,40 L35,30 L25,25 L35,20 Z" />
            {/* Connecting lines */}
            <line x1="0" y1="0" x2="80" y2="80" />
            <line x1="80" y1="0" x2="0" y2="80" />
            <line x1="40" y1="0" x2="40" y2="80" />
            <line x1="0" y1="40" x2="80" y2="40" />
            <circle cx="40" cy="40" r="10" />
            <circle cx="40" cy="40" r="30" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#islamic-pattern)" />
    </svg>
  );
}
