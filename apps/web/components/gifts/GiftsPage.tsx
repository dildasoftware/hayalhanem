'use client';

import { useEffect, useRef, useState } from 'react';
import { isLetterOpen, type GiftLetter } from '@hayalhanem/shared';
import { useAuth } from '../../hooks/useAuth';
import { useLoad } from '../../hooks/useLoad';
import { getGifts } from '../../lib/api';
import { formatDate, todayIstanbul } from '../../lib/date';
import Envelope from '../dashboard/Envelope';
import Notice from '../ui/Notice';
import World from '../world/World';
import GiftForm from './GiftForm';
import SentGifts from './SentGifts';
import ShareGift from './ShareGift';

export default function GiftsPage() {
  const { user, loading } = useAuth();
  const [sealed, setSealed] = useState<GiftLetter | null>(null);
  const { data, error, reload } = useLoad(
    async () => (user ? (await getGifts()).data! : []),
    user?.id,
  );
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!sealed) return;
    scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [sealed]);

  return (
    <>
      <div className="relative grid bg-gece">
        <div className="sticky top-0 h-svh self-start [grid-area:1/1]">
          <World view="mektup" />
        </div>
        <div className="relative w-full min-w-0 px-3 pb-52 pt-28 [grid-area:1/1]">
          {sealed ? (
            <div className="gece mx-auto max-w-3xl bg-gece/80 px-5 py-8 text-white md:px-10">
              <h1 ref={heading} tabIndex={-1} className="text-baslik focus:outline-none">
                Mektubun mühürlendi
              </h1>
              <Envelope
                sealed
                locked
                note={
                  <>
                    <span className="block font-display text-2xl">{sealed.to_name}</span>
                    {isLetterOpen(sealed.opens_on, todayIstanbul())
                      ? 'Bugünden itibaren açabilir.'
                      : `${formatDate(sealed.opens_on)} günü açılacak.`}
                  </>
                }
              />
              <h2 className="mb-4 mt-8 text-ara">Şimdi ona ulaştır</h2>
              <ShareGift gift={sealed} />
              <button className="bag mt-8 text-xl" onClick={() => setSealed(null)}>
                Bir mektup daha yaz
              </button>
            </div>
          ) : (
            <GiftForm
              onSealed={(gift) => {
                setSealed(gift);
                void reload();
              }}
            />
          )}
        </div>
      </div>

      {user && !loading && (error || !!data?.length) && (
        <div className="sayfa py-16 md:py-24">
          {error ? (
            <Notice tone="error" onRetry={reload}>
              {error}
            </Notice>
          ) : (
            <SentGifts gifts={data!} onChange={reload} />
          )}
        </div>
      )}
    </>
  );
}
