'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Button from '../components/ui/Button';

/** Beklenmeyen hata: sayfa beyaz kalmaz, kullanıcı ne yapacağını bilir. */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="gece min-h-screen bg-gece text-white">
      <div className="sayfa pt-[20svh]">
        <h1 className="text-baslik">Bir şey ters gitti</h1>
        <p className="mb-6 mt-3 max-w-lg text-xl">
          Sayfa açılamadı. Kaydettiklerin yerinde duruyor. Tekrar dene, olmazsa birkaç
          dakika sonra yeniden gel.
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Button onClick={reset}>Tekrar dene</Button>
          <Link href="/" className="bag text-xl">
            Ana sayfaya dön
          </Link>
        </div>
      </div>
    </main>
  );
}
