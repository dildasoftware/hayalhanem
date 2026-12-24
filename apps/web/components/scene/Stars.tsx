/** Sabit tohumlu yıldızlar: sunucu ve tarayıcı aynı göğü çizer. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const random = seeded(1448);
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: random() * 100,
  // Ufka doğru seyrekleşir
  y: random() ** 1.5 * 78,
  size: random() > 0.85 ? 3 : random() > 0.5 ? 2 : 1.4,
  twinkle: i % 9 === 0,
  delay: random() * 5,
}));

export default function Stars({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {STARS.map((s, i) => (
        <span
          key={i}
          className={`absolute rounded-full bg-safran-acik ${s.twinkle ? 'animate-kirpis' : ''}`}
          style={{
            left: `${s.x.toFixed(2)}%`,
            top: `${s.y.toFixed(2)}%`,
            width: s.size,
            height: s.size,
            opacity: s.size > 2 ? 0.95 : 0.6,
            animationDelay: s.twinkle ? `${s.delay.toFixed(1)}s` : undefined,
          }}
        />
      ))}
    </div>
  );
}
