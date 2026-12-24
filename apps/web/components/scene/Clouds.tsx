/** Minyatür bulutu: düz boya, kıvrımlı kontur. */
function Cloud({ className, delay }: { className: string; delay: number }) {
  return (
    <svg
      viewBox="0 0 260 90"
      className={`absolute animate-bulut ${className}`}
      style={{ animationDelay: `${delay}s` }}
    >
      <path
        d="M10 70C-2 58 10 42 28 46C28 24 58 16 72 32C82 8 122 6 132 30C146 14 180 20 180 42C200 32 222 44 216 60C234 56 252 62 254 70C230 78 200 74 180 78C140 86 100 74 70 80C46 84 24 80 10 70Z"
        fill="#FFFFFF"
        fillOpacity=".13"
      />
      <path
        d="M34 62C24 54 38 44 44 54C47 60 40 64 37 60M92 50C84 34 110 26 114 42C116 52 102 54 101 46M162 58C156 46 176 40 179 52C180 59 170 60 169 55M54 72C100 62 150 72 226 66"
        stroke="#FFFFFF"
        strokeOpacity=".32"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export default function Clouds() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Yazılar solda durur; bulutlar sağ yarıda gezer */}
      <Cloud
        className="left-[48%] top-[52%] w-44 md:left-[56%] md:top-[30%] md:w-72"
        delay={0}
      />
      <Cloud className="left-[80%] top-[8%] hidden w-64 md:block" delay={-30} />
    </div>
  );
}
