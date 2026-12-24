const BEADS = 7;

/** Üst üste yazılan günler, ipe dizilen taneler. Yedi tanede tur tamamlanır ve yeniden başlar. */
export default function Tesbih({ streak }: { streak: number }) {
  const filled = streak === 0 ? 0 : ((streak - 1) % BEADS) + 1;
  return (
    <svg
      viewBox="0 0 200 40"
      className="h-9 w-44 overflow-visible"
      role="img"
      aria-label={streak ? `${streak} kez üst üste` : 'Seri henüz başlamadı'}
    >
      <path
        d="M2 10Q100 48 198 10"
        fill="none"
        stroke="#14215C"
        strokeOpacity=".5"
        strokeWidth="2"
      />
      {Array.from({ length: BEADS }, (_, i) => {
        const t = (i + 0.7) / (BEADS + 0.4);
        const x = 2 + 196 * t;
        const y = 10 + 38 * 2 * t * (1 - t);
        return (
          <circle
            key={i}
            cx={x.toFixed(1)}
            cy={y.toFixed(1)}
            r="10"
            stroke="#0B6E70"
            strokeWidth="2"
            className="transition-[fill] duration-500"
            fill={i < filled ? '#0B6E70' : '#E6EDF8'}
          />
        );
      })}
    </svg>
  );
}
