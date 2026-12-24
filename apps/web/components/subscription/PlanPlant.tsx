/** Planın adındaki bitki: tohum, çiçek, meşe. */
export default function PlanPlant({ plan }: { plan: 'free' | 'flower' | 'oak' }) {
  return (
    <svg
      viewBox="0 0 160 160"
      aria-hidden="true"
      className="-ml-2 h-32 w-32 md:h-40 md:w-40"
    >
      <path d="M10 140C40 122 118 122 150 140Z" fill="#5B3A4A" />
      {plan === 'free' && (
        <>
          <path
            d="M80 130C80 112 78 104 80 88"
            stroke="#137A5F"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M80 92C60 92 50 80 50 66C68 66 80 76 80 92ZM80 98C98 98 110 88 111 74C94 73 81 82 80 98Z"
            fill="#1FA37A"
          />
        </>
      )}
      {plan === 'flower' && (
        <>
          <path d="M80 130V74" stroke="#137A5F" strokeWidth="5" strokeLinecap="round" />
          <path
            d="M80 128C54 122 48 96 54 72C68 88 76 104 80 128ZM80 128C102 122 110 102 106 82C92 94 84 108 80 128Z"
            fill="#1FA37A"
          />
          <path
            d="M80 78C56 74 56 42 64 18C70 32 74 34 80 10C86 34 90 32 96 18C104 42 104 74 80 78Z"
            fill="#C21F3A"
          />
          <path d="M80 70C72 62 72 46 80 34C88 46 88 62 80 70Z" fill="#F6B93B" />
        </>
      )}
      {plan === 'oak' && (
        <>
          <path
            d="M70 132L74 92L52 72L57 67L76 82V60H84V82L104 65L109 70L87 92L91 132Z"
            fill="#6B3A45"
          />
          <g fill="#137A5F">
            <circle cx="48" cy="58" r="26" />
            <circle cx="112" cy="58" r="26" />
            <circle cx="80" cy="38" r="32" />
            <circle cx="80" cy="66" r="22" />
          </g>
          <g fill="#1FA37A">
            <circle cx="40" cy="50" r="8" />
            <circle cx="72" cy="24" r="10" />
            <circle cx="118" cy="50" r="8" />
            <circle cx="92" cy="60" r="7" />
          </g>
          <g fill="#F6B93B">
            <circle cx="58" cy="72" r="5" />
            <circle cx="98" cy="36" r="5" />
            <circle cx="120" cy="72" r="5" />
            <circle cx="60" cy="42" r="5" />
          </g>
        </>
      )}
    </svg>
  );
}
