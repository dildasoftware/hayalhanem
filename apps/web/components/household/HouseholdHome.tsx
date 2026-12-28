'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  TREE_STAGE_LABELS,
  treeStage,
  type Household,
  type SharedDream,
} from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { sayAmen } from '../../lib/api';
import { joinNames } from '../../lib/names';
import Notice from '../ui/Notice';
import Garden from '../world/Garden';
import type { WorldHandle } from '../world/World';
import Letters from './Letters';
import Members from './Members';

/** Âminin ışığı gökte burada durur */
const SKY = { x: 0.62, y: 0.16 };

export default function HouseholdHome({
  home,
  reload,
}: {
  home: Household;
  reload: () => Promise<void>;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  /** Sunucu yanıtını beklemeden gösterilen âminler */
  const [said, setSaid] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const world = useRef<WorldHandle>(null);
  const hero = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const me = home.members.find((m) => m.is_me)!;
  const dream = home.dreams.find((d) => d.id === picked);
  const items = useMemo(
    () =>
      home.dreams.map((d) => ({
        id: d.id,
        title: d.title,
        owner: d.is_mine ? 'Sen' : d.owner_name,
        done: d.steps_done,
        fulfilled: d.fulfilled,
        created_at: d.created_at,
      })),
    [home.dreams],
  );

  const pick = useCallback((id: string) => {
    setPicked(id);
    hero.current?.scrollIntoView({ block: 'start' });
  }, []);
  // Ağaç seçilince ekran okuyucu ve klavye de yeni başlığa geçer
  useEffect(() => {
    if (picked) heading.current?.focus({ preventScroll: true });
  }, [picked]);

  const amensOf = (d: SharedDream) =>
    d.my_amen || !said.includes(d.id) ? d.amens : [...d.amens, me.name];
  const amened = (d: SharedDream) => d.my_amen || said.includes(d.id);

  const amen = async (d: SharedDream) => {
    setError(null);
    setSaid((s) => [...s, d.id]);
    if (picked === d.id) void world.current?.release(SKY.x, SKY.y, d.id);
    try {
      await sayAmen(d.id);
    } catch (err) {
      setSaid((s) => s.filter((id) => id !== d.id));
      setError(errorMessage(err));
    }
  };

  const amenButton = (d: SharedDream, night: boolean) =>
    d.is_mine ? null : amened(d) ? (
      <p className={`font-bold ${night ? 'text-safran-acik' : 'text-cini'}`}>
        Âmin dedin
      </p>
    ) : (
      <button
        onClick={() => amen(d)}
        aria-label={`“${d.title}” hayaline âmin de`}
        className={`pointer-events-auto rounded-md px-6 py-2.5 text-xl font-bold text-white transition-colors ${night ? 'bg-lal hover:bg-lal-koyu' : 'bg-cini hover:bg-murekkep'}`}
      >
        Âmin de
      </button>
    );

  return (
    <>
      <section
        ref={hero}
        className="gece relative h-[92svh] min-h-[620px] overflow-hidden bg-gece text-white md:h-[84svh]"
      >
        <Garden
          items={items}
          label="Hane bahçesindeki hayaller"
          onPick={pick}
          picked={dream?.id}
          worldRef={world}
        />
        {dream && (
          <div className="ortu pointer-events-none absolute inset-0 bg-gradient-to-b from-gece/80 via-gece/20 to-transparent md:bg-gradient-to-r md:from-gece/80 md:via-gece/40 md:via-35% md:to-65%" />
        )}
        <div className="sayfa pointer-events-none relative pt-28">
          {dream ? (
            <div className="space-y-3 text-xl">
              <button
                onClick={() => setPicked(null)}
                className="bag pointer-events-auto text-xl"
              >
                Bütün bahçeye dön
              </button>
              <h1
                ref={heading}
                tabIndex={-1}
                className="max-w-[14ch] break-words text-baslik focus:outline-none"
              >
                {dream.title}
              </h1>
              <p>
                {dream.is_mine ? 'Senin hayalin' : `${dream.owner_name} diledi`}.{' '}
                <strong className="text-safran-acik">
                  {TREE_STAGE_LABELS[treeStage(dream.steps_done, dream.fulfilled)]}
                </strong>
              </p>
              <p aria-live="polite" className="max-w-md">
                {amensOf(dream).length > 0
                  ? `${joinNames(amensOf(dream))} âmin dedi.`
                  : dream.is_mine
                    ? 'Hane halkın âmin dediğinde burada göreceksin.'
                    : 'İlk âmini sen de.'}
              </p>
              <div className="pt-2">
                {amenButton(dream, true)}
                {dream.is_mine && (
                  <Link href={`/hayal/${dream.id}`} className="bag pointer-events-auto">
                    Hayaline git
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              <h1 className="max-w-[14ch] break-words text-baslik">{home.name}</h1>
              <p className="mt-3 max-w-md text-xl">
                {home.dreams.length === 0
                  ? 'Bahçeniz ilk fidanını bekliyor.'
                  : `Bahçenizde ${home.dreams.length} hayal birlikte büyüyor. Bir ağaca dokun, yanına git.`}
              </p>
            </>
          )}
        </div>
      </section>

      <div className="sayfa space-y-20 py-16 md:py-24">
        {error && <Notice tone="error">{error}</Notice>}

        <section aria-labelledby="shared-heading">
          <h2 id="shared-heading" className="mb-4 text-baslik">
            Birlikte dilenenler
          </h2>
          {home.dreams.length === 0 ? (
            <p className="max-w-xl text-xl">
              Paylaşmak için{' '}
              <Link href="/dashboard" className="bag">
                bir hayalini aç
              </Link>{' '}
              ve “Hanenle paylaş” de. Mektubun ve adımların yine yalnızca sende kalır.
            </p>
          ) : (
            <ul>
              {home.dreams.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-col gap-3 border-b-2 border-murekkep/15 py-5 md:flex-row md:items-center md:justify-between md:gap-8"
                >
                  <div className="min-w-0">
                    <button
                      onClick={() => pick(d.id)}
                      className="break-words text-left font-display text-ara hover:text-lal"
                    >
                      {d.title}
                    </button>
                    <p className="text-murekkep/80">
                      {d.is_mine ? 'Senin' : d.owner_name},{' '}
                      {TREE_STAGE_LABELS[
                        treeStage(d.steps_done, d.fulfilled)
                      ].toLocaleLowerCase('tr-TR')}
                      {amensOf(d).length > 0 && `. ${joinNames(amensOf(d))} âmin dedi`}
                    </p>
                  </div>
                  <div className="shrink-0">{amenButton(d, false)}</div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <Letters letters={home.letters} />
        <Members home={home} reload={reload} />
      </div>
    </>
  );
}
