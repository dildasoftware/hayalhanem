'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from './Logo';

const item = 'block py-2.5 font-display text-4xl';

export default function MobileNav({
  links,
  isLoggedIn,
  onSignOut,
}: {
  links: { href: string; label: string }[];
  isLoggedIn: boolean;
  onSignOut: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname() ?? '';
  useEffect(() => ref.current?.close(), [pathname]);
  const close = () => ref.current?.close();

  return (
    <div className="lg:hidden">
      <button
        onClick={() => ref.current?.showModal()}
        className="-mr-2 px-2 py-2 text-xl font-bold"
        aria-haspopup="dialog"
      >
        Menü
      </button>
      <dialog
        ref={ref}
        aria-label="Menü"
        className="gece m-0 h-dvh max-h-none w-screen max-w-none bg-gece p-0 text-white"
      >
        <div className="sayfa flex h-20 items-center justify-between">
          <Logo />
          <button onClick={close} className="-mr-2 px-2 py-2 text-xl font-bold">
            Kapat
          </button>
        </div>
        <nav aria-label="Mobil menü" className="sayfa pt-8">
          {links.map((link) => (
            <Link key={link.href} href={link.href} onClick={close} className={item}>
              {link.label}
            </Link>
          ))}
          {isLoggedIn ? (
            <>
              <Link href="/ayarlar" onClick={close} className={item}>
                Ayarlar
              </Link>
              <button
                onClick={onSignOut}
                className="mt-8 text-xl underline underline-offset-8"
              >
                Çıkış yap
              </button>
            </>
          ) : (
            <div className="mt-8 flex items-center gap-6 text-xl">
              <Link
                href="/kayit"
                onClick={close}
                className="rounded-md bg-lal px-6 py-3 font-bold"
              >
                Kayıt ol
              </Link>
              <Link
                href="/giris"
                onClick={close}
                className="underline underline-offset-8"
              >
                Giriş yap
              </Link>
            </div>
          )}
        </nav>
      </dialog>
    </div>
  );
}
