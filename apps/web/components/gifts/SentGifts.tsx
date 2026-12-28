'use client';

import { useState } from 'react';
import { isLetterOpen, type GiftLetter } from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { deleteGift } from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import WaxSeal from '../scene/WaxSeal';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Notice from '../ui/Notice';
import ShareGift from './ShareGift';

function status(gift: GiftLetter, today: string): string {
  if (gift.opened_at) return `${formatDate(gift.opened_at)} günü mührünü kırdı`;
  return isLetterOpen(gift.opens_on, today)
    ? 'Günü geldi, henüz açılmadı'
    : `${formatDate(gift.opens_on)} günü açılacak`;
}

/** Yazdığı mektuplar: açıldı mı, bağlantısı ne, geri alınsın mı. */
export default function SentGifts({
  gifts,
  onChange,
}: {
  gifts: GiftLetter[];
  onChange: () => Promise<void>;
}) {
  const [taking, setTaking] = useState<GiftLetter | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const today = todayIstanbul();

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await deleteGift(taking!.id);
      await onChange();
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
    setTaking(null);
  };

  return (
    <section aria-labelledby="sent-heading" className="max-w-3xl">
      <h2 id="sent-heading" className="text-baslik">
        Yazdığın mektuplar
      </h2>
      {error && <Notice tone="error">{error}</Notice>}
      <ul className="mt-4">
        {gifts.map((g) => (
          <li key={g.id} className="border-b-2 border-murekkep/15 py-6">
            <div className="flex items-center gap-5">
              <WaxSeal broken={!!g.opened_at} className="h-14 w-14 shrink-0" />
              <div className="min-w-0">
                <h3 className="break-words text-ara">{g.to_name}</h3>
                <p className="text-xl text-murekkep/80">{status(g, today)}</p>
              </div>
            </div>
            <details className="mt-3 text-xl">
              <summary className="bag inline-block cursor-pointer py-1">
                Bağlantı ve mektup
                <span className="sr-only">: {g.to_name}</span>
              </summary>
              <div className="mt-4 space-y-6">
                <ShareGift gift={g} />
                <div className="bg-kagit px-6 py-6">
                  <p className="satirli whitespace-pre-wrap break-words">{g.content}</p>
                  <p className="mt-3 text-right font-display text-2xl">{g.from_name}</p>
                </div>
                <button
                  className="text-lal underline underline-offset-4"
                  onClick={() => setTaking(g)}
                >
                  Mektubu geri al
                </button>
              </div>
            </details>
          </li>
        ))}
      </ul>
      <Modal isOpen={!!taking} onClose={() => setTaking(null)} title="Mektubu geri al">
        <p className="mb-6 text-xl">
          Mektup silinir, gönderdiğin bağlantı artık açılmaz. Bunu geri alamazsın.
        </p>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="ghost" onClick={() => setTaking(null)}>
            Vazgeç
          </Button>
          <Button loading={busy} onClick={remove}>
            Geri al
          </Button>
        </div>
      </Modal>
    </section>
  );
}
