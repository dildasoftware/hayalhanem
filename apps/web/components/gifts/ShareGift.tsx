'use client';

import { useEffect, useState } from 'react';
import { isLetterOpen, type GiftLetter } from '@hayalhanem/shared';
import { formatDate, todayIstanbul } from '../../lib/date';
import { isDemoMode } from '../../lib/supabase';
import Button from '../ui/Button';

/** Mektubun bağlantısı; gönderen kendi eliyle ulaştırır. */
export default function ShareGift({ gift }: { gift: GiftLetter }) {
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState<boolean | null>(null);
  useEffect(() => setLink(`${window.location.origin}/m/${gift.code}`), [gift.code]);

  const text = isLetterOpen(gift.opens_on, todayIstanbul())
    ? 'Sana bir mektup yazdım. Mührünü kırabilirsin:'
    : `Sana bir mektup yazdım ve mühürledim. ${formatDate(gift.opens_on)} günü açılacak:`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4 text-xl">
      <div className="flex flex-wrap items-center gap-3">
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${text} ${link}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md bg-cini px-6 py-3 font-bold text-white hover:bg-murekkep"
        >
          WhatsApp’tan gönder
        </a>
        <Button
          variant="secondary"
          onClick={copy}
          // Koyu zeminde lacivert düğme kaybolur
          className="[.gece_&]:bg-white [.gece_&]:text-murekkep [.gece_&]:enabled:hover:bg-ay"
        >
          Bağlantıyı kopyala
        </Button>
        <span role="status">
          {copied === true && 'Kopyalandı.'}
          {copied === false && 'Kopyalanamadı, aşağıdan seçip kopyala.'}
        </span>
      </div>
      <input
        readOnly
        value={link}
        aria-label={`${gift.to_name} için mektup bağlantısı`}
        onFocus={(e) => e.target.select()}
        className="w-full rounded-md border-2 border-murekkep/25 bg-kagit px-4 py-3 text-murekkep"
      />
      <p>
        Bağlantıyı alan herkes mektubu okuyabilir, yalnızca ona gönder.
        {isDemoMode && ' Deneme modunda bağlantı yalnızca bu tarayıcıda açılır.'}
      </p>
    </div>
  );
}
