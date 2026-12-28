'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../hooks/useAuth';
import { errorMessage, useLoad } from '../../hooks/useLoad';
import { getInvite, joinHousehold } from '../../lib/api';
import { withNext } from '../../lib/nextPath';
import { isDemoMode } from '../../lib/supabase';
import Button from '../ui/Button';
import Notice from '../ui/Notice';
import Doorstep from './Doorstep';

/** Davet bağlantısının açtığı kapı. Girişsiz de görünür; katılmak için hesap gerekir. */
export default function JoinHousehold({ code }: { code: string }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const invite = useLoad(async () => (await getInvite(code)).data!, code);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const join = async () => {
    setSaving(true);
    setError(null);
    try {
      await joinHousehold(code);
      router.push('/hane');
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  if (invite.error)
    return (
      <Doorstep title="Bu kapı açılmadı">
        <p>{invite.error}</p>
        <p>Seni davet eden kişiden yeni bir bağlantı iste.</p>
        <Link href="/" className="bag">
          Ana sayfaya dön
        </Link>
      </Doorstep>
    );
  if (!invite.data || loading) return <Doorstep title="Kapı çalınıyor…">{null}</Doorstep>;

  const here = `/davet/${code}`;
  return (
    <Doorstep title={`${invite.data.name} seni bekliyor`}>
      <p>
        {invite.data.owner_name} seni hanesine çağırdı. Şu an {invite.data.member_count}{' '}
        kişi var.
      </p>
      <p>
        Katılınca hanedekiler adını görür. Hayallerini sen paylaşmadıkça kimse göremez;
        paylaştığında da yalnızca adı ve ağacı görünür.
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      {user || isDemoMode ? (
        <Button onClick={join} loading={saving}>
          Haneye katıl
        </Button>
      ) : (
        <div className="flex flex-wrap items-center gap-6">
          <Link
            href={withNext('/kayit', here)}
            className="rounded-md bg-lal px-6 py-3 font-bold transition-colors hover:bg-lal-koyu"
          >
            Hesap aç ve katıl
          </Link>
          <Link href={withNext('/giris', here)} className="bag">
            Hesabım var
          </Link>
        </div>
      )}
    </Doorstep>
  );
}
