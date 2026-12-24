'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Notice from '../../../components/ui/Notice';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../lib/supabase';

/** E-postadaki bağlantı buraya gelir; Supabase istemcisi URL'deki kodu oturuma çevirir. */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { session, loading } = useAuth();
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(
        updateError.code === 'same_password'
          ? 'Yeni şifren eskisinden farklı olmalı.'
          : 'Şifre güncellenemedi. Yeni bir bağlantı isteyip tekrar dene.',
      );
      setSaving(false);
      return;
    }
    router.push('/dashboard');
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-playfair font-bold text-surface text-center">
        Yeni şifre belirle
      </h1>

      {!loading && !session ? (
        <Notice tone="error">
          Bu bağlantı geçersiz veya süresi dolmuş.{' '}
          <Link href="/sifremi-unuttum" className="underline">
            Yeni bağlantı iste
          </Link>
        </Notice>
      ) : (
        <form onSubmit={submit} className="space-y-6">
          {error && <Notice tone="error">{error}</Notice>}
          <Input
            label="Yeni şifren"
            type="password"
            autoComplete="new-password"
            minLength={8}
            hint="En az 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="gold" fullWidth loading={saving || loading}>
            Şifremi güncelle
          </Button>
        </form>
      )}
    </div>
  );
}
