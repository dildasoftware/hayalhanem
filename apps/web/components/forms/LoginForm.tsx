'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { nextPath } from '../../lib/nextPath';
import { supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Notice from '../ui/Notice';
import PasswordInput from '../ui/PasswordInput';
import CheckEmail from './CheckEmail';

const ERRORS: Record<string, string> = {
  invalid_credentials: 'E-posta veya şifre hatalı.',
  over_request_rate_limit: 'Çok fazla deneme oldu. Birkaç dakika sonra tekrar dene.',
};

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [unconfirmed, setUnconfirmed] = useState(false);
  const router = useRouter();
  const next = () => nextPath(new URLSearchParams(window.location.search).get('devam'));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (authError?.code === 'email_not_confirmed') return setUnconfirmed(true);
    if (authError)
      return setError(
        ERRORS[authError.code ?? ''] ??
          'Giriş yapılamadı. Bağlantını kontrol edip tekrar dene.',
      );
    router.push(next() ?? '/dashboard');
    router.refresh();
  };

  if (unconfirmed)
    return (
      <CheckEmail email={email} next={next()} onBack={() => setUnconfirmed(false)} />
    );

  return (
    <form onSubmit={submit} className="w-full space-y-5">
      {error && <Notice tone="error">{error}</Notice>}
      <Input
        label="E-posta adresin"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={loading}
      />
      <PasswordInput
        label="Şifren"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        disabled={loading}
      />
      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Giriş yap
      </Button>
    </form>
  );
}
