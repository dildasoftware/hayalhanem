'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { useRamadanSeason } from '../../hooks/useRamadan';
import { NAV_LINKS, RAMADAN_LINK } from '../../lib/constants';
import Logo from './Logo';
import MobileNav from './MobileNav';

/** Üstü koyu olan sayfalar */
const NIGHT_PAGES = [
  '/',
  '/dashboard',
  '/hayal-yaz',
  '/mektup',
  '/ilham',
  '/hane',
  '/ramazan',
  '/nefes',
  '/nasilsin',
  '/gunluk',
];
const NIGHT_PREFIXES = ['/hayal/', '/hane/', '/davet/', '/m/'];

export default function Header() {
  const pathname = usePathname() ?? '';
  const { user, loading, signOut } = useAuth();
  const season = useRamadanSeason();
  // Planlar en sonda kalır
  const links =
    user && season
      ? [...NAV_LINKS.slice(0, -1), RAMADAN_LINK, ...NAV_LINKS.slice(-1)]
      : NAV_LINKS;
  const night =
    NIGHT_PAGES.includes(pathname) || NIGHT_PREFIXES.some((p) => pathname.startsWith(p));

  return (
    <header className={`absolute inset-x-0 top-0 z-30 ${night ? 'gece text-white' : ''}`}>
      <div className="sayfa flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav
          aria-label="Ana menü"
          className="hidden items-center gap-5 text-xl lg:flex xl:gap-7"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline"
            >
              {link.label}
            </Link>
          ))}
          <span className={`flex items-center gap-5 ${loading ? 'invisible' : ''}`}>
            {user ? (
              <>
                <Link
                  href="/ayarlar"
                  className="hover:underline hover:underline-offset-8"
                >
                  Ayarlar
                </Link>
                <button
                  onClick={signOut}
                  className="hover:underline hover:underline-offset-8"
                >
                  Çıkış
                </button>
              </>
            ) : (
              <>
                <Link href="/giris" className="hover:underline hover:underline-offset-8">
                  Giriş
                </Link>
                <Link
                  href="/kayit"
                  className={`rounded-md px-4 py-2 font-bold ${night ? 'bg-white text-murekkep' : 'bg-murekkep text-white'}`}
                >
                  Kayıt ol
                </Link>
              </>
            )}
          </span>
        </nav>
        <MobileNav links={links} isLoggedIn={!!user} onSignOut={signOut} />
      </div>
    </header>
  );
}
