'use client';

import { useState } from 'react';
import {
  PREP_WEEKS,
  prepWeekOn,
  type PrepStep,
  type PrepWeek,
  type Ramadan,
} from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { setPrepStep } from '../../lib/api';
import Notice from '../ui/Notice';

/** Ramazan'a hazırlık: bu haftanın iki adımı, altında diğer haftalar. */
export default function Preparation({
  ramadan,
  today,
  initial,
}: {
  ramadan: Ramadan;
  today: string;
  initial: string[];
}) {
  const [done, setDone] = useState(() => new Set(initial));
  const [error, setError] = useState<string | null>(null);
  const current = prepWeekOn(ramadan, today);
  if (!current) return null;

  const mark = (step: string, on: boolean) =>
    setDone((old) => {
      const next = new Set(old);
      if (on) next.add(step);
      else next.delete(step);
      return next;
    });
  const toggle = async (step: string, on: boolean) => {
    mark(step, on);
    setError(null);
    try {
      await setPrepStep(step, on);
    } catch (err) {
      mark(step, !on);
      setError(errorMessage(err));
    }
  };

  return (
    <section aria-labelledby="prep-heading">
      <h2 id="prep-heading" className="text-baslik">
        Bu hafta: {current.title}
      </h2>
      <p className="mt-3 max-w-2xl text-xl">
        Ramazan’a altı haftada, küçük adımlarla hazırlan. Her hafta gönlün için bir,
        bedenin için bir adım var. Hepsini yapman gerekmez.
      </p>
      {error && (
        <div className="mt-6">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <div className="mt-8 bg-kagit">
        <Steps week={current} done={done} onToggle={toggle} className="p-6 md:p-10" />
        <figure className="bg-cini px-6 py-8 text-white md:px-10">
          <blockquote>
            <p lang="ar" dir="rtl" className="font-arapca text-3xl leading-[2]">
              {current.verse.arabic}
            </p>
            <p className="mt-3 max-w-2xl text-xl md:text-2xl">{current.verse.text}</p>
          </blockquote>
          <figcaption className="mt-2 text-lg">{current.verse.source}</figcaption>
        </figure>
      </div>

      <h3 className="mt-12 text-ara">Diğer haftalar</h3>
      <div className="mt-3 border-b border-murekkep/20">
        {PREP_WEEKS.filter((w) => w !== current).map((week) => {
          const count = [week.heart, week.body].filter((s) => done.has(s.key)).length;
          return (
            <details key={week.left} className="border-t border-murekkep/20">
              <summary className="cursor-pointer py-4 text-xl">
                <span className="font-bold">{week.title}</span>, {week.left} hafta kala
                {count > 0 && (
                  <span className="text-murekkep/80">
                    {count === 2 ? ' (ikisi de tamam)' : ' (biri tamam)'}
                  </span>
                )}
              </summary>
              <Steps week={week} done={done} onToggle={toggle} className="pb-8 pt-2" />
            </details>
          );
        })}
      </div>

      <div className="mt-10 max-w-2xl space-y-3 text-lg text-murekkep/85">
        <p>
          <strong>Oruç tutamıyorsan</strong> bu ay yine senin. Defterin kimseye oruç
          sormaz; akşam cümleni yazar, kandilini bırakırsın.
        </p>
        <p>
          Beden adımları genel bilgidir. Düzenli ilaç kullanıyorsan, süren bir hastalığın
          varsa ya da hamileysen orucu doktorunla konuş. Kaynaklar:{' '}
          <a
            className="bag"
            href="https://www.aa.com.tr/tr/ramazan-2026/saglik-bakanligi-ramazanda-saglikli-beslenme-onerileri-paylasti/3834541"
          >
            Sağlık Bakanlığının Ramazan önerileri
          </a>{' '}
          ve{' '}
          <a
            className="bag"
            href="https://www.moh.gov.sa/en/awarenessplateform/SeasonalAndFestivalHealth/Educational-Content/Pages/Preparing-Body-Fasting-Ramadan.aspx"
          >
            Suudi Arabistan Sağlık Bakanlığının hazırlık sayfası (İngilizce)
          </a>
          .
        </p>
      </div>
    </section>
  );
}

function Steps({
  week,
  done,
  onToggle,
  className,
}: {
  week: PrepWeek;
  done: Set<string>;
  onToggle: (step: string, on: boolean) => void;
  className: string;
}) {
  const rows: [string, PrepStep][] = [
    ['Gönlün için', week.heart],
    ['Bedenin için', week.body],
  ];
  return (
    <div className={`grid gap-8 md:grid-cols-2 md:gap-12 ${className}`}>
      {rows.map(([label, step]) => (
        <div key={step.key}>
          <p className="mb-2 font-bold text-cini">{label}</p>
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              className="mt-1.5 h-6 w-6 shrink-0 accent-[#C21F3A]"
              checked={done.has(step.key)}
              onChange={(e) => onToggle(step.key, e.target.checked)}
              aria-describedby={`${step.key}-aciklama`}
            />
            <span className="text-2xl font-bold leading-snug">{step.title}</span>
          </label>
          <p id={`${step.key}-aciklama`} className="mt-2 pl-9 text-xl">
            {step.text}
          </p>
        </div>
      ))}
    </div>
  );
}
