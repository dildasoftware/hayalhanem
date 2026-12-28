'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Button from '../../../components/ui/Button';
import Notice from '../../../components/ui/Notice';
import { nextPath } from '../../../lib/nextPath';
import { supabase } from '../../../lib/supabase';

/**
 * E-postadaki doğrulama ve şifre yenileme bağlantıları buraya gelir. Kod düğmeye basılınca
 * kullanılır; bağlantıları önceden açan posta programları kodu harcamasın.
 */
export default function VerifyPage() {
  const router = useRouter();
  const [link, setLink] = useState<{
    code: string;
    type: 'magiclink' | 'recovery';
    next: string | null;
  } | null>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const code = params.get('kod');
    if (!code) return setState('error');
    setLink({
      code,
      type: params.get('tur') === 'recovery' ? 'recovery' : 'magiclink',
      next: nextPath(params.get('devam')),
    });
  }, []);

  const reset = link?.type === 'recovery';
  const verify = async () => {
    if (!link) return;
    setState('loading');
    const { error } = await supabase.auth.verifyOtp({
      token_hash: link.code,
      type: link.type,
    });
    if (error) return setState('error');
    router.replace(reset ? '/sifre-yenile' : (link.next ?? '/dashboard'));
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <h1 className="text-baslik">{reset ? 'Şifreni yenile' : 'Hesabını aç'}</h1>
      {state === 'error' ? (
        <Notice tone="error">
          Bu bağlantı geçersiz, kullanılmış ya da süresi dolmuş.{' '}
          <Link
            href={reset ? '/sifremi-unuttum' : '/giris'}
            className="underline underline-offset-4"
          >
            {reset ? 'Yeni bağlantı iste' : 'Giriş yapmayı dene'}
          </Link>
        </Notice>
      ) : (
        <>
          <p className="text-xl">
            {reset
              ? 'Devam edince yeni şifreni belirleyeceksin.'
              : 'Son adım: e-postanın sana ait olduğunu onayla.'}
          </p>
          <Button fullWidth onClick={verify} loading={state === 'loading' || !link}>
            {reset ? 'Devam et' : 'E-postamı doğrula'}
          </Button>
        </>
      )}
    </div>
  );
}
