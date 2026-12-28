'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { errorMessage } from '../../hooks/useLoad';
import { registerUser } from '../../lib/api';
import { nextPath } from '../../lib/nextPath';
import { isDemoMode, supabase } from '../../lib/supabase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Notice from '../ui/Notice';
import PasswordInput from '../ui/PasswordInput';
import CheckEmail from './CheckEmail';

export default function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const router = useRouter();
  const next = () =>
    nextPath(new URLSearchParams(window.location.search).get('devam')) ?? undefined;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Hesabı yalnızca backend oluşturur; tarayıcıda ayrıca signUp çağrılmaz
      if (!isDemoMode) {
        const { data } = await registerUser({ email, password, name, next: next() });
        if (data?.needsConfirmation) {
          setWaiting(true);
          return;
        }
      }
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError)
        throw new Error(
          'Hesabın oluşturuldu ama giriş yapılamadı. Giriş sayfasından tekrar dene.',
        );
      router.push(next() ?? '/dashboard');
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (waiting)
    return (
      <CheckEmail
        email={email}
        next={next() ?? null}
        onBack={() => {
          setWaiting(false);
          setEmail('');
        }}
      />
    );

  return (
    <form onSubmit={submit} className="w-full space-y-5">
      {error && <Notice tone="error">{error}</Notice>}
      <Input
        label="Adın"
        autoComplete="name"
        minLength={2}
        maxLength={100}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        disabled={loading}
      />
      <Input
        label="E-posta adresin"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={loading}
        hint="Hayallerin zamanı gelince bu adrese döner."
      />
      <PasswordInput
        label="Şifren"
        autoComplete="new-password"
        minLength={8}
        maxLength={128}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        disabled={loading}
        hint="En az 8 karakter"
      />
      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Kayıt ol
      </Button>
    </form>
  );
}
