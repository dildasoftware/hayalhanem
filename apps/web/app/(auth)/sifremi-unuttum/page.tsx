'use client';

import { useState } from 'react';
import Link from 'next/link';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Notice from '../../../components/ui/Notice';
import { supabase } from '../../../lib/supabase';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('loading');
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/sifre-yenile`,
    });
    setState(error ? 'error' : 'sent');
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-playfair font-bold text-surface mb-2">
          Şifreni mi unuttun?
        </h1>
        <p className="text-surface/70">E-postanı yaz, yenileme bağlantısı gönderelim.</p>
      </div>

      {state === 'sent' ? (
        <Notice tone="success">
          Bu adrese kayıtlı bir hesap varsa bağlantı yola çıktı. Gelen kutunu ve spam
          klasörünü kontrol et.
        </Notice>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {state === 'error' && (
            <Notice tone="error">Bağlantı gönderilemedi. Birazdan tekrar dene.</Notice>
          )}
          <Input
            label="E-posta adresin"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" variant="gold" fullWidth loading={state === 'loading'}>
            Bağlantı gönder
          </Button>
        </form>
      )}

      <p className="text-center text-sm">
        <Link href="/giris" className="text-accent hover:underline">
          Girişe dön
        </Link>
      </p>
    </div>
  );
}
