'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Notice from '../../../components/ui/Notice';
import { errorMessage } from '../../../hooks/useLoad';
import { requestAccountLink } from '../../../lib/api';
import { isDemoMode } from '../../../lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    setError(null);
    try {
      if (!isDemoMode) await requestAccountLink(email, 'reset');
      setState('sent');
    } catch (err) {
      setError(errorMessage(err));
      setState('idle');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-baslik text-murekkep mb-2">Şifreni mi unuttun?</h1>
        <p className="text-murekkep/80">E-postanı yaz, yenileme bağlantısı gönderelim.</p>
      </div>

      {state === 'sent' ? (
        <Notice tone="success">
          Bu adrese kayıtlı bir hesap varsa bağlantı yola çıktı. Gelen kutunu ve spam
          klasörünü kontrol et.
        </Notice>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {error && <Notice tone="error">{error}</Notice>}
          <Input
            label="E-posta adresin"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" fullWidth loading={state === 'loading'}>
            Bağlantı gönder
          </Button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/giris" className="bag">
          Girişe dön
        </Link>
      </p>
    </div>
  );
}
