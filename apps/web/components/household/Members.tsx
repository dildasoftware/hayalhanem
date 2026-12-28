'use client';

import { useEffect, useState } from 'react';
import { MAX_HOUSEHOLD, type Household, type HouseholdMember } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { closeInvite, createInvite, removeMember, renameHousehold } from '../../lib/api';
import { formatDate } from '../../lib/date';
import { isDemoMode } from '../../lib/supabase';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';

const quiet =
  'text-lal underline decoration-lal/40 decoration-2 underline-offset-4 hover:decoration-lal';

export default function Members({
  home,
  reload,
}: {
  home: Household;
  reload: () => Promise<void>;
}) {
  const [leaving, setLeaving] = useState<HouseholdMember | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState(home.name);
  const full = home.members.length >= MAX_HOUSEHOLD;

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await work();
      await reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
      setLeaving(null);
    }
  };

  return (
    <section aria-labelledby="members-heading">
      <h2 id="members-heading" className="mb-4 text-baslik">
        Hane halkı
      </h2>
      {error && <Notice tone="error">{error}</Notice>}
      <ul className="max-w-2xl">
        {home.members.map((m) => (
          <li
            key={m.id}
            className="flex flex-wrap items-baseline justify-between gap-x-6 border-b-2 border-murekkep/15 py-4 text-xl"
          >
            <span className="min-w-0 break-words">
              <strong>{m.name}</strong>
              {m.is_me && ' (sen)'}
              {m.is_owner && <span className="text-murekkep/80">, haneyi kuran</span>}
            </span>
            {(m.is_me || home.is_owner) && (
              <button className={quiet} onClick={() => setLeaving(m)}>
                {m.is_me ? 'Haneden ayrıl' : 'Çıkar'}
                {!m.is_me && <span className="sr-only">: {m.name}</span>}
              </button>
            )}
          </li>
        ))}
      </ul>

      {home.is_owner && (
        <div className="mt-10 max-w-2xl space-y-10">
          <div>
            <h3 className="text-ara">Birini davet et</h3>
            {full ? (
              <p className="mt-2 text-xl">
                Hane doldu. En fazla {MAX_HOUSEHOLD} kişi olabilir.
              </p>
            ) : home.invite ? (
              <InviteLink
                name={home.name}
                invite={home.invite}
                busy={busy}
                onRenew={() => run(createInvite)}
                onClose={() => run(closeInvite)}
              />
            ) : (
              <>
                <p className="mb-4 mt-2 text-xl">
                  Bir bağlantı oluştur, sevdiklerine kendin gönder. Bağlantı 7 gün geçerli
                  olur.
                </p>
                <Button
                  variant="secondary"
                  loading={busy}
                  onClick={() => run(createInvite)}
                >
                  Davet bağlantısı oluştur
                </Button>
              </>
            )}
          </div>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void run(() => renameHousehold(name.trim()));
            }}
          >
            <Input
              label="Hanenin adı"
              value={name}
              maxLength={80}
              onChange={(e) => setName(e.target.value)}
              className="min-w-0 flex-1 basis-56"
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={busy || name.trim().length < 2 || name.trim() === home.name}
            >
              Adı değiştir
            </Button>
          </form>
        </div>
      )}

      <Modal
        isOpen={!!leaving}
        onClose={() => setLeaving(null)}
        title={
          leaving?.is_me ? 'Haneden ayrıl' : `${leaving?.name} haneden çıkarılsın mı?`
        }
      >
        <p className="mb-6 text-xl">
          {leaving?.is_me
            ? `Paylaştığın hayaller yalnızca senin olur. Ortak mektuplara yazdığın sayfalar hanede kalır; kalmasını istemiyorsan önce onları sil.${
                home.members.length === 1
                  ? ' Hanede başka kimse olmadığı için hane ve mektupları da silinir.'
                  : ''
              }`
            : 'Paylaştığı hayaller ortak bahçeden kalkar, ortak mektupları artık göremez. Davet bağlantısı da kapanır.'}
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => setLeaving(null)}>
            Vazgeç
          </Button>
          <Button loading={busy} onClick={() => run(() => removeMember(leaving!.id))}>
            {leaving?.is_me ? 'Ayrıl' : 'Çıkar'}
          </Button>
        </div>
      </Modal>
    </section>
  );
}

function InviteLink({
  name,
  invite,
  busy,
  onRenew,
  onClose,
}: {
  name: string;
  invite: NonNullable<Household['invite']>;
  busy: boolean;
  onRenew: () => void;
  onClose: () => void;
}) {
  const [link, setLink] = useState('');
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState<boolean | null>(null);
  useEffect(() => {
    setLink(`${window.location.origin}/davet/${invite.code}`);
    setCanShare(!!navigator.share);
    setCopied(null);
  }, [invite.code]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mt-2 space-y-4 text-xl">
      <p>
        Bağlantıyı bilen herkes katılabilir, yalnızca sevdiklerine gönder.{' '}
        {formatDate(invite.expires_at)} gününe kadar geçerli.
        {isDemoMode && ' Demoda bağlantı yalnızca bu tarayıcıda örnek bir davet açar.'}
      </p>
      <input
        readOnly
        value={link}
        aria-label="Davet bağlantısı"
        onFocus={(e) => e.target.select()}
        className="w-full rounded-md border-2 border-murekkep/25 bg-kagit px-4 py-3"
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={copy}>
          Bağlantıyı kopyala
        </Button>
        {canShare && (
          <Button
            variant="ghost"
            onClick={() =>
              // Paylaşım penceresini kapatmak hata sayılmaz
              navigator
                .share({
                  text: `Seni HayalHanem'de “${name}” hanesine çağırıyorum.`,
                  url: link,
                })
                .catch(() => undefined)
            }
          >
            Gönder
          </Button>
        )}
        <span role="status">
          {copied === true && 'Kopyalandı.'}
          {copied === false && 'Kopyalanamadı, yukarıdan seçip kopyala.'}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <button disabled={busy} onClick={onRenew} className="bag">
          Yeni bağlantı oluştur
        </button>
        <button disabled={busy} onClick={onClose} className={quiet}>
          Bağlantıyı kapat
        </button>
      </div>
    </div>
  );
}
