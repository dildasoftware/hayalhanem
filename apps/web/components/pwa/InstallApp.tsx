'use client';

import { useEffect, useState } from 'react';
import Button from '../ui/Button';

interface InstallEvent extends Event {
  prompt(): Promise<unknown>;
}

/** Tarayıcı bu olayı sayfa açılırken bir kez gönderir; ayarlar açılana kadar burada durur */
let offer: InstallEvent | null = null;

/** Kök düzende durur: kurulum önerisini yakalar, çevrimdışı sayfasını hazırlar. */
export function AppSetup() {
  useEffect(() => {
    const keep = (e: Event) => {
      e.preventDefault();
      offer = e as InstallEvent;
      window.dispatchEvent(new Event('kurulabilir'));
    };
    window.addEventListener('beforeinstallprompt', keep);
    if (process.env.NODE_ENV === 'production')
      navigator.serviceWorker?.register('/sw.js').catch(() => undefined);
    return () => window.removeEventListener('beforeinstallprompt', keep);
  }, []);
  return null;
}

/** Ayarlardaki "telefonuna ekle" bölümü. */
export default function InstallApp() {
  const [mode, setMode] = useState<'installed' | 'button' | 'ios' | 'menu' | null>(null);
  useEffect(() => {
    const look = () =>
      setMode(
        matchMedia('(display-mode: standalone)').matches
          ? 'installed'
          : offer
            ? 'button'
            : /iPhone|iPad/.test(navigator.userAgent)
              ? 'ios'
              : 'menu',
      );
    look();
    window.addEventListener('kurulabilir', look);
    return () => window.removeEventListener('kurulabilir', look);
  }, []);
  if (!mode || mode === 'installed') return null;

  return (
    <section className="space-y-4 border-t border-murekkep/20 pt-8">
      <h2 className="text-ara">Uygulama gibi kullan</h2>
      <p className="text-murekkep/80">
        {mode === 'ios'
          ? 'Safari’de paylaş düğmesine, sonra “Ana Ekrana Ekle”ye dokun.'
          : mode === 'menu'
            ? 'Tarayıcının menüsünden “Ana ekrana ekle”yi ya da “Uygulamayı yükle”yi seç.'
            : 'Ana ekranına ekle, tek dokunuşla açılsın.'}
      </p>
      {mode === 'button' && (
        <Button
          variant="secondary"
          onClick={async () => {
            await offer?.prompt();
            offer = null;
            setMode('menu');
          }}
        >
          Ana ekrana ekle
        </Button>
      )}
    </section>
  );
}
