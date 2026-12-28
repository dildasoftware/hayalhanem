'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { NAV_LINKS } from '../../lib/constants';
import Logo from './Logo';
import MobileNav from './MobileNav';

/** Üstü koyu olan sayfalar */
const NIGHT_PAGES = ['/', '/dashboard', '/hayal-yaz', '/ilham', '/hane'];
const NIGHT_PREFIXES = ['/hayal/', '/hane/', '/davet/'];

export default function Header() {
  const pathname = usePathname();
  const { user, loading, signOut } = useAuth();
  const night =
    NIGHT_PAGES.includes(pathname) || NIGHT_PREFIXES.some((p) => pathname.startsWith(p));

  return (
    <header className={`absolute inset-x-0 top-0 z-30 ${night ? 'gece text-white' : ''}`}>
      <div className="sayfa flex h-20 items-center justify-between gap-6">
        <Logo />
        <nav aria-label="Ana menü" className="hidden items-center gap-7 text-xl md:flex">
          {NAV_LINKS.map((link) => (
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
        <MobileNav isLoggedIn={!!user} onSignOut={signOut} />
      </div>
    </header>
  );
}
