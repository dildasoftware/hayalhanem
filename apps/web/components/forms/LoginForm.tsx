'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../../lib/supabase';
import Input from '../ui/Input';
import Button from '../ui/Button';

export default function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        throw new Error(
          authError.code === 'invalid_credentials'
            ? 'E-posta veya şifre hatalı.'
            : 'Giriş yapılamadı. Lütfen tekrar deneyin.',
        );
      }

      if (data.session) {
        // Yalnızca site içi adrese dön ('//site.com' dış adrestir)
        const next = new URLSearchParams(window.location.search).get('devam');
        router.push(next && /^\/(?![\/\\])/.test(next) ? next : '/dashboard');
        router.refresh();
      }
    } catch (err: any) {
      setError(err.message || 'Giriş yaparken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-6 w-full max-w-sm">
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm">
          {error}
        </div>
      )}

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

      <Button type="submit" variant="gold" className="w-full" loading={loading}>
        Giriş Yap
      </Button>
    </form>
  );
}
