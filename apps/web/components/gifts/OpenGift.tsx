'use client';

import { useState } from 'react';
import Link from 'next/link';
import { daysBetween } from '@hayalhanem/shared';
import { useLoad } from '../../hooks/useLoad';
import { getGiftByCode, giftCalendarUrl, markGiftOpened } from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import { isDemoMode } from '../../lib/supabase';
import Envelope from '../dashboard/Envelope';
import Notice from '../ui/Notice';
import World from '../world/World';

/** Bağlantıyla gelen zarf. Hesap istemez; günü gelince mührü kırılır. */
export default function OpenGift({ code }: { code: string }) {
  const {
    data: gift,
    error,
    reload,
  } = useLoad(async () => (await getGiftByCode(code)).data!, code);
  const [opened, setOpened] = useState(false);
  const locked = gift?.content === null;
  const left = gift ? daysBetween(todayIstanbul(), gift.opens_on) : 0;

  return (
    <article className="relative grid bg-gece">
      <div className="sticky top-0 h-svh self-start [grid-area:1/1]">
        <World view="mektup" />
      </div>
      <div className="relative mx-auto w-full min-w-0 max-w-3xl px-4 pb-[18svh] pt-28 [grid-area:1/1]">
        <div className="gece bg-gece/80 px-5 py-8 text-xl text-white md:px-10">
          {error ? (
            <div className="space-y-6">
              <h1 className="text-baslik">Zarf açılamadı</h1>
              <Notice tone="error" onRetry={reload}>
                {error}
              </Notice>
            </div>
          ) : !gift ? (
            <p>Zarfın getiriliyor…</p>
          ) : (
            <>
              <h1 className="break-words text-baslik">{gift.to_name}</h1>
              <p className="mt-3 break-words">
                Sana mühürlü bir mektup var. Yazan: <strong>{gift.from_name}</strong>
              </p>
              {gift.is_mine && (
                <p className="mt-3 text-safran-acik">
                  Bu mektubu sen yazdın. Bağlantıyı alan kişi sayfayı böyle görecek.
                </p>
              )}
              <Envelope
                key={String(locked)}
                sealed
                locked={locked}
                onOpen={() => {
                  setOpened(true);
                  // Haber gidemese de mektup okunur
                  markGiftOpened(code).catch(() => undefined);
                }}
                note={
                  locked ? (
                    <>
                      <span className="block font-display text-3xl">
                        {left === 1 ? 'Yarın açılıyor' : `${left} gün sonra açılacak`}
                      </span>
                      {formatDate(gift.opens_on)}
                    </>
                  ) : (
                    'Günü geldi. Mühre dokun, mektubun açılsın. Açtığını yazan kişi de öğrenecek.'
                  )
                }
              >
                <p className="satirli whitespace-pre-wrap break-words text-xl md:text-2xl">
                  {gift.content}
                </p>
                <p className="mt-6 break-words text-right font-display text-3xl">
                  {gift.from_name}
                </p>
              </Envelope>

              {locked && (
                <div className="mt-8 space-y-3 text-center">
                  {!isDemoMode && (
                    <a
                      href={giftCalendarUrl(code)}
                      className="inline-block rounded-md bg-white px-6 py-3 font-bold text-murekkep hover:bg-ay"
                    >
                      Takvimime ekle
                    </a>
                  )}
                  <p>Bu bağlantıyı sakla, o gün buradan açacaksın.</p>
                </div>
              )}
              {(locked || opened) && !gift.is_mine && (
                <div className="mt-12 border-t border-white/25 pt-8">
                  <h2 className="text-ara">
                    {opened ? 'Sen de birine yaz' : 'Beklerken sen de birine yaz'}
                  </h2>
                  <p className="mt-2">
                    Söylemek isteyip ertelediğin bir şey varsa mühürle, seçtiğin gün
                    açılsın.
                  </p>
                  <Link
                    href="/mektup"
                    className="mt-5 inline-block rounded-md bg-lal px-6 py-3 font-bold text-white hover:bg-lal-koyu"
                  >
                    Mektup yaz
                  </Link>
                </div>
              )}
              <p className="mt-10 text-lg">
                Bu mektup seni rahatsız ettiyse{' '}
                <Link href="/iletisim" className="bag">
                  bize yaz
                </Link>
                .
              </p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
