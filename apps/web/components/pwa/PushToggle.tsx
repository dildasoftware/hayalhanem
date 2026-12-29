'use client';

import { useEffect, useState } from 'react';
import { errorMessage } from '../../hooks/useLoad';
import { readPush, turnOffPush, turnOnPush, type PushState } from '../../lib/push';
import Button from '../ui/Button';

/**
 * Telefon bildirimi düğmesi. `full` ayarlardaki bölümdür; diğeri mühürden hemen sonra,
 * yalnızca bildirim henüz açık değilse görünen kısa hâlidir.
 */
export default function PushToggle({ full = false }: { full?: boolean }) {
  const [state, setState] = useState<PushState | null>(null);
  const [key, setKey] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justOn, setJustOn] = useState(false);

  useEffect(() => {
    readPush()
      .then((r) => {
        setState(r.state);
        setKey(r.key);
      })
      // Bildirim ek bir kolaylık; okunamazsa sayfa bozulmaz
      .catch(() => setState('none'));
  }, []);

  const run = async (action: () => Promise<PushState>) => {
    setBusy(true);
    setError(null);
    try {
      const next = await action();
      setState(next);
      setJustOn(next === 'on');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  const on = () => run(() => turnOnPush(key!));

  if (!state || state === 'none') return null;

  if (!full) {
    if (state === 'on' && !justOn) return null;
    return (
      <div className="mt-7 max-w-md text-xl" aria-live="polite">
        {state === 'on' ? (
          <p>Tamam, mektubun döndüğünde telefonuna haber gelecek.</p>
        ) : state === 'off' ? (
          <button onClick={on} disabled={busy} className="bag text-left">
            {busy ? 'Açılıyor…' : 'Mektubum dönünce telefonuma haber ver'}
          </button>
        ) : state === 'install' ? (
          <p>
            Telefonuna haber gelsin istersen Safari’de paylaş düğmesinden “Ana Ekrana
            Ekle”yi seç, sonra Ayarlar’dan bildirimi aç.
          </p>
        ) : null}
        {error && <p role="alert">{error}</p>}
      </div>
    );
  }

  return (
    <section className="space-y-4 border-t border-murekkep/20 pt-8">
      <h2 className="text-ara">Telefon bildirimi</h2>
      <p className="text-murekkep/80">
        {state === 'on'
          ? 'Bu cihaza mektupların ve niyetlerin için bildirim geliyor.'
          : state === 'blocked'
            ? 'Bu site için bildirimlere izin verilmemiş. Tarayıcının site ayarlarından izin verip sayfayı yenile.'
            : state === 'install'
              ? 'iPhone’da bildirim için önce uygulamayı ana ekranına ekle, sonra oradan açıp buraya dön.'
              : 'Mektubun döndüğünde ya da niyetinin günü geldiğinde bu cihaza haber gelsin. Kilit ekranında hayalinin adı görünebilir.'}
      </p>
      {error && (
        <p role="alert" className="font-bold text-lal">
          {error}
        </p>
      )}
      {state === 'off' && (
        <Button variant="secondary" onClick={on} loading={busy}>
          Bildirimleri aç
        </Button>
      )}
      {state === 'on' && (
        <Button
          variant="secondary"
          loading={busy}
          onClick={() => run(async () => (await turnOffPush(), 'off'))}
        >
          Bildirimleri kapat
        </Button>
      )}
    </section>
  );
}
