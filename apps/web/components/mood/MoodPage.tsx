'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { daysBetween, MOODS, type Mood } from '@hayalhanem/shared';
import { createJournalEntry } from '../../lib/api';
import { todayIstanbul } from '../../lib/date';
import EntryForm from '../journal/EntryForm';
import World from '../world/World';

const HARD = 'zor';

/** Hâlini seç, bir ayet ya da dua oku, soruya cevap yaz. Seçilen hâl kaydedilmez. */
export default function MoodPage() {
  const [picked, setPicked] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setPicked(location.hash.slice(1) || null);
    read();
    addEventListener('hashchange', read);
    return () => removeEventListener('hashchange', read);
  }, []);
  const mood = MOODS.find((m) => m.key === picked);
  const pick = (key: string) => {
    // Yenileyince yerinde dursun, geri tuşu hâlden hâle gezmesin
    history.replaceState(history.state, '', `#${key}`);
    setPicked(key);
  };

  const answer = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const choose = (key: string) => {
    pick(key);
    // Gök değişirken cevabın başı da görünsün diye yalnızca yarım ekran kaydırılır
    requestAnimationFrame(() => {
      const top = answer.current!.getBoundingClientRect().top - innerHeight * 0.45;
      if (top > 0) scrollBy({ top, behavior: reduced ? 'auto' : 'smooth' });
    });
  };

  return (
    <>
      <section className="gece relative overflow-hidden bg-gece text-white">
        <World view="gok" hour={picked === HARD ? 'seher' : mood?.sky} />
        <div className="perde pointer-events-none absolute inset-0" />
        <div className="sayfa relative flex min-h-[78svh] flex-col justify-center pb-28 pt-28 md:pb-32">
          <h1 className="text-dev">Bugün nasılsın?</h1>
          <p className="mt-4 max-w-md text-xl">
            En yakın olanı seç, gök de sana uysun. Seçimini kaydetmiyoruz.
          </p>
          <div className="mt-8 flex max-w-xl flex-wrap gap-x-3 gap-y-3 text-xl">
            {[...MOODS, { key: HARD, label: 'Çok zorlanıyorum' }].map((m) => (
              <button
                key={m.key}
                aria-pressed={picked === m.key}
                onClick={() => choose(m.key)}
                className="rounded-full border-2 border-white/35 bg-gece/55 px-5 py-2 backdrop-blur-sm transition-colors hover:border-safran aria-pressed:border-safran aria-pressed:bg-safran aria-pressed:font-bold aria-pressed:text-murekkep aria-pressed:[text-shadow:none]"
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Cevap, manzaranın önüne konmuş bir kâğıt gibi durur */}
      <div ref={answer} className="sayfa relative pb-24">
        <div className="-mt-16 max-w-4xl bg-kagit px-5 py-10 md:-mt-20 md:px-12 md:py-14">
          {mood ? (
            <Answer key={mood.key} mood={mood} />
          ) : picked === HARD ? (
            <Support />
          ) : (
            <p className="max-w-xl text-xl">
              Seçince burada sana uygun bir ayet, hadis ya da dua ve içini dökmen için bir
              soru göreceksin. Yazmak istemezsen{' '}
              <Link href="/nefes" className="bag">
                göl kenarında iki dakika soluklan
              </Link>
              .
            </p>
          )}
        </div>
      </div>
    </>
  );
}

function Answer({ mood }: { mood: Mood }) {
  const { passages } = mood;
  // Her gün başka bir sözle açılır
  const [index, setIndex] = useState(
    () => daysBetween('2026-01-01', todayIstanbul()) % passages.length,
  );
  const [saved, setSaved] = useState(false);
  const done = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (saved) done.current?.focus();
  }, [saved]);
  const passage = passages[index];

  return (
    <section aria-label={mood.label}>
      <p className="text-ara">{mood.opening}</p>

      <figure className="-mx-5 mt-7 bg-cini px-5 py-10 text-white md:-mx-12 md:px-12 md:py-12">
        <div aria-live="polite">
          <blockquote>
            {passage.arabic && (
              <p
                lang="ar"
                dir="rtl"
                className="font-arapca text-4xl leading-[2] md:text-5xl md:leading-[2]"
              >
                {passage.arabic}
              </p>
            )}
            <p className="mt-5 max-w-2xl text-2xl md:text-3xl">{passage.text}</p>
          </blockquote>
          <figcaption className="mt-3 text-lg">{passage.source}</figcaption>
        </div>
        <button
          onClick={() => setIndex((index + 1) % passages.length)}
          className="mt-6 text-lg underline decoration-cini-acik decoration-2 underline-offset-4 hover:decoration-white"
        >
          Başka bir söz oku
        </button>
      </figure>

      <div className="mt-10">
        {saved ? (
          <div className="space-y-3 text-xl">
            <p ref={done} tabIndex={-1} className="font-bold focus:outline-none">
              Günlüğüne eklendi. Yalnızca sen okuyabilirsin.
            </p>
            <p>
              <Link href={mood.next.href} className="bag">
                {mood.next.label}
              </Link>
            </p>
            <p>
              <Link href="/gunluk" className="bag">
                Günlüğünü aç
              </Link>
            </p>
          </div>
        ) : (
          <>
            <EntryForm
              label={mood.question}
              draftKey="hal"
              onSave={async (content) => {
                await createJournalEntry({ content });
                setSaved(true);
              }}
            />
            <p className="mt-6 text-xl">
              Yazmak istemiyorsan{' '}
              <Link href={mood.next.href} className="bag">
                {mood.next.label.charAt(0).toLocaleLowerCase('tr') +
                  mood.next.label.slice(1)}
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </section>
  );
}

/** Zor durumda ayet ya da yazı ödevi verilmez; önce gerçek bir insana ulaşmak kolaylaştırılır. */
function Support() {
  return (
    <section aria-label="Destek" className="max-w-2xl space-y-5 text-xl">
      <p className="text-ara">
        Bunu söylemen iyi oldu. Tek başına taşımak zorunda değilsin.
      </p>
      <p>
        <strong>Kendine zarar vermeyi düşünüyorsan ya da güvende değilsen</strong> şimdi
        112’yi ara. Aramak zor geliyorsa yanındaki birinden aramasını iste.
      </p>
      <p>
        <a
          href="tel:112"
          className="inline-block rounded-md bg-lal px-6 py-3 font-bold text-white hover:bg-lal-koyu"
        >
          112’yi ara
        </a>
      </p>
      <p>
        <strong>Güvendiğin birine haber ver.</strong> Uzun anlatman gerekmez, “Bugün iyi
        değilim, yanımda olur musun?” yeter.
      </p>
      <p>
        <a href="tel:183" className="bag">
          Alo 183
        </a>{' '}
        Aile ve Sosyal Hizmetler Bakanlığının destek hattıdır, ücretsizdir ve her saat
        açıktır.
      </p>
      <p>
        Bu hâl günlerdir sürüyorsa aile hekimine ya da bir ruh sağlığı uzmanına anlat.
        HayalHanem bir defterdir, onların yerini tutmaz.
      </p>
    </section>
  );
}
