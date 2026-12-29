import Link from 'next/link';
import Logo from './Logo';

const GROUPS = [
  {
    title: 'Hayalhane',
    links: [
      { href: '/hayal-yaz', label: 'Hayal yaz' },
      { href: '/mektup', label: 'Sevdiğine mektup' },
      { href: '/nefes', label: 'Göl kenarında iki dakika' },
      { href: '/ilham', label: 'İlham' },
      { href: '/abonelik', label: 'Planlar' },
      { href: '/nasil-calisir', label: 'Nasıl çalışır?' },
    ],
  },
  {
    title: 'Yardım',
    links: [
      { href: '/sss', label: 'Sık sorulan sorular' },
      { href: '/iletisim', label: 'İletişim' },
    ],
  },
  {
    title: 'Yasal',
    links: [
      { href: '/gizlilik', label: 'Gizlilik politikası' },
      { href: '/kvkk', label: 'KVKK aydınlatma metni' },
      { href: '/sartlar', label: 'Kullanım şartları' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="gece bg-gece py-16 text-white">
      <div className="sayfa grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-white/80">
            Işığı yanan bir ev, içinde yarına yazılmış mektuplar.
          </p>
        </div>
        {GROUPS.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="mb-3 text-2xl">{g.title}</h2>
            <ul className="space-y-1.5">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-white/85 hover:text-white hover:underline"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
