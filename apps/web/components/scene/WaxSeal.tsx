/** Mum mühür. `broken` olunca iki yarıya ayrılır. */
export default function WaxSeal({
  broken = false,
  className = '',
}: {
  broken?: boolean;
  className?: string;
}) {
  const half = 'transition-transform duration-700 ease-out';
  const body =
    'M0-50C14-54 24-44 34-38C46-32 54-20 50-6C56 6 50 20 42 30C38 44 24 48 12 48C0 56-14 50-26 44C-40 42-48 30-48 16C-56 4-52-12-44-24C-42-38-28-46-14-46C-10-50-5-50 0-50Z';
  const face = (
    <>
      <path d={body} fill="#C21F3A" />
      <circle r="35" fill="#9C142C" />
      <circle r="32" fill="#B21A34" />
      {/* Sekiz köşeli yıldız */}
      <path
        d="M0-24L7-17H17V-7L24 0L17 7V17H7L0 24L-7 17H-17V7L-24 0L-17-7V-17H-7Z"
        fill="#E5506A"
      />
      <path d="M3-10A10 10 0 1 0 3 10A8 8 0 1 1 3-10Z" fill="#9C142C" />
    </>
  );
  return (
    <svg
      viewBox="-60 -60 120 120"
      className={`overflow-visible ${className}`}
      aria-hidden="true"
    >
      <defs>
        <clipPath id="muhur-sol">
          <path d="M-70-70H4L-6-22L8-4L-4 20L4 70H-70Z" />
        </clipPath>
        <clipPath id="muhur-sag">
          <path d="M70-70H4L-6-22L8-4L-4 20L4 70H70Z" />
        </clipPath>
      </defs>
      <g
        className={half}
        style={{ transform: broken ? 'translate(-26px,14px) rotate(-16deg)' : 'none' }}
      >
        <g clipPath="url(#muhur-sol)">{face}</g>
      </g>
      <g
        className={half}
        style={{ transform: broken ? 'translate(26px,18px) rotate(14deg)' : 'none' }}
      >
        <g clipPath="url(#muhur-sag)">{face}</g>
      </g>
    </svg>
  );
}
