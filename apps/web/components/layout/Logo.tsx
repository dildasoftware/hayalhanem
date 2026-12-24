import Link from 'next/link';

export default function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 font-display text-[1.75rem] leading-none"
    >
      {/* Penceresi yanan ev */}
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <path d="M5 13H27V30H5Z" fill="#FFF3E4" />
        <path d="M1 13L8 4H24L31 13Z" fill="#C21F3A" />
        <path d="M11 25V20A5 5 0 0 1 21 20V25Z" fill="#F6B93B" />
      </svg>
      HayalHanem
    </Link>
  );
}
