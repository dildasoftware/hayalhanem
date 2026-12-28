'use client';

import { useState } from 'react';
import { errorMessage } from '../../hooks/useLoad';
import { requestAccountLink } from '../../lib/api';
import Button from '../ui/Button';
import Notice from '../ui/Notice';

/** Hesap açıldı, doğrulama bağlantısı bekleniyor. */
export default function CheckEmail({
  email,
  next,
  onBack,
}: {
  email: string;
  next: string | null;
  onBack: () => void;
}) {
  const [state, setState] = useState<'idle' | 'loading' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  const resend = async () => {
    setState('loading');
    setError(null);
    try {
      await requestAccountLink(email, 'confirm', next ?? undefined);
      setState('sent');
    } catch (err) {
      setError(errorMessage(err));
      setState('idle');
    }
  };

  return (
    <div className="space-y-5 text-xl" role="status">
      <h2 className="text-ara">E-postanı doğrula</h2>
      <p>
        <strong className="break-words">{email}</strong> adresine bir bağlantı gönderdik.
        Bağlantıya dokununca hesabın açılacak. Birkaç dakika içinde gelmezse spam
        klasörüne de bak.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      {state === 'sent' && (
        <Notice tone="success">
          Yeni bağlantı istendi. Dakikada en fazla bir bağlantı gönderiyoruz.
        </Notice>
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={resend} loading={state === 'loading'}>
          Yeniden gönder
        </Button>
        <Button variant="ghost" onClick={onBack}>
          Adresi değiştir
        </Button>
      </div>
    </div>
  );
}
