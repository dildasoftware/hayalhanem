'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase, isDemoMode } from '../../lib/supabase';
import { registerUser } from '../../lib/api';
import { nextPath } from '../../lib/nextPath';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Notice from '../ui/Notice';

export default function RegisterForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError('Şifreler eşleşmiyor.');
      setLoading(false);
      return;
    }

    if (password.length < 8) {
      setError('Şifre en az 8 karakter olmalıdır.');
      setLoading(false);
      return;
    }

    try {
      // Hesabı yalnızca backend oluşturur; tarayıcıda ayrıca signUp çağrılmaz
      if (!isDemoMode) {
        await registerUser({ email, password, name });
      }

      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        throw new Error(
          'Hesabın oluşturuldu ama giriş yapılamadı. Giriş sayfasından tekrar dene.',
        );
      }

      const next = new URLSearchParams(window.location.search).get('devam');
      router.push(nextPath(next) ?? '/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Kayıt olurken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister} className="w-full space-y-5">
      {error && <Notice tone="error">{error}</Notice>}

      <Input
        label="Adın soyadın"
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        placeholder="Ahmet Yılmaz"
        disabled={loading}
      />

      <Input
        label="E-posta adresin"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        placeholder="ornek@email.com"
        disabled={loading}
      />

      <Input
        label="Şifren"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        placeholder="••••••••"
        disabled={loading}
      />

      <Input
        label="Şifren (tekrar)"
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        placeholder="••••••••"
        disabled={loading}
      />

      <Button type="submit" variant="primary" className="w-full" loading={loading}>
        Kayıt ol
      </Button>
    </form>
  );
}
