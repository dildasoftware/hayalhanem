'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { daysBetween, MOODS, type Mood } from '@hayalhanem/shared';
import { createJournalEntry } from '../../lib/api';
import { todayIstanbul } from '../../lib/date';
import EntryForm from '../journal/EntryForm';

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

  return (
    <div className="sayfa max-w-4xl pb-24 pt-32">
      <h1 className="text-baslik">Bugün nasılsın?</h1>
      <p className="mt-3 max-w-2xl text-xl">
        En yakın olanı seç. Hangisini seçtiğini kaydetmiyoruz.
      </p>
      <div className="mt-7 flex flex-wrap gap-3 text-xl">
        {[...MOODS, { key: HARD, label: 'Çok zorlanıyorum' }].map((m) => (
          <button
            key={m.key}
            aria-pressed={picked === m.key}
            onClick={() => pick(m.key)}
            className="rounded-md bg-kagit px-4 py-2 transition-colors hover:bg-safran-acik aria-pressed:bg-murekkep aria-pressed:font-bold aria-pressed:text-white"
          >
            {m.label}
          </button>
        ))}
      </div>

      {mood && <Answer key={mood.key} mood={mood} />}
      {picked === HARD && <Support />}
    </div>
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
    <section aria-label={mood.label} className="mt-12">
      <p className="text-ara">{mood.opening}</p>

      <figure className="mt-6 bg-cini px-6 py-8 text-white md:px-10 md:py-10">
        <div aria-live="polite">
          <blockquote>
            {passage.arabic && (
              <p lang="ar" dir="rtl" className="font-arapca text-3xl leading-[2]">
                {passage.arabic}
              </p>
            )}
            <p className="mt-4 max-w-2xl text-2xl">{passage.text}</p>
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
    <section aria-label="Destek" className="mt-12 max-w-2xl space-y-5 text-xl">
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
