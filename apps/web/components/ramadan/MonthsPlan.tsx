'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  addDays,
  applyPlan,
  canPlan,
  HIJRI_MONTHS,
  holyDayOn,
  isEveOfRamadan,
  loneFridays,
  PLAN_KINDS,
  PLAN_LABELS,
  planText,
  suggestedDays,
  toHijri,
  weekdayOf,
  type DayPlan,
  type FastSet,
  type PlanKind,
  type Ramadan,
} from '@hayalhanem/shared';
import { errorMessage } from '../../hooks/useLoad';
import { setDayPlan } from '../../lib/api';
import Notice from '../ui/Notice';

const WEEKDAYS = ['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'];
const RECEP = 7;
const SABAN = 8;
const ABOUT: Record<number, string> = {
  [RECEP]: 'Isınma ayı. Az ama düzenli yapabileceğin bir şey seç.',
  [SABAN]:
    'Hz. Âişe, Peygamberimizin Ramazan dışında en çok bu ayda oruç tuttuğunu anlatır (Buhari, Savm 52).',
};
const SETS: { set: FastSet; label: string }[] = [
  { set: 'haftalik', label: 'Pazartesi ve perşembeler' },
  { set: 'ak-gunler', label: 'Ayın 13, 14 ve 15’i' },
];

const day = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString('tr-TR', {
    timeZone: 'UTC',
    ...options,
  });
const longDay = (date: string) =>
  day(date, { day: 'numeric', month: 'long', weekday: 'long' });

/** Recep ve Şaban'ın bu haftadan sonraki günleri */
function monthsOf(ramadan: Ramadan, today: string): [number, string[]][] {
  const months = new Map<number, string[]>();
  const monday = addDays(today, -((weekdayOf(today) + 6) % 7));
  for (let d = monday; d < ramadan.start; d = addDays(d, 1)) {
    const { month } = toHijri(d);
    if (month === RECEP || month === SABAN)
      months.set(month, [...(months.get(month) ?? []), d]);
  }
  return [...months];
}

/** Üç aylar planı: ne yapacağını seç, takvimde günlerine dokun. */
export default function MonthsPlan({
  ramadan,
  today,
  initial,
}: {
  ramadan: Ramadan;
  today: string;
  initial: DayPlan[];
}) {
  const [plan, setPlan] = useState(initial);
  const [kind, setKind] = useState<PlanKind>('nafile');
  const [error, setError] = useState<string | null>(null);

  const change = async (dates: string[], on: boolean) => {
    const before = plan;
    setPlan(applyPlan(plan, kind, dates, on));
    setError(null);
    try {
      await setDayPlan(kind, dates, on);
    } catch (err) {
      setPlan(before);
      setError(errorMessage(err));
    }
  };
  const kindsOn = (date: string) =>
    PLAN_KINDS.filter((k) => plan.some((p) => p.date === date && p.kind === k));

  const next = plan
    .map((p) => p.date)
    .filter((d) => d >= today)
    .sort()[0];
  const fridays = loneFridays(plan).filter((d) => d >= today);
  const eve = plan.some((p) => p.kind === 'nafile' && isEveOfRamadan(ramadan, p.date));

  return (
    <section aria-labelledby="plan-heading">
      <h2 id="plan-heading" className="text-baslik">
        Üç ayların planı
      </h2>
      <p className="mt-3 max-w-2xl text-xl">
        Ne yapmak istediğini seç, sonra takvimde günlerine dokun. Bir önceki akşam sana
        hatırlatırız.
      </p>

      <fieldset className="mt-7">
        <legend className="sr-only">Ne planlıyorsun?</legend>
        <div className="flex flex-wrap gap-x-6 gap-y-3 text-xl">
          {PLAN_KINDS.map((k) => (
            <label key={k} className="cursor-pointer">
              <input
                type="radio"
                name="plan-turu"
                className="peer sr-only"
                checked={kind === k}
                onChange={() => setKind(k)}
              />
              <span className="flex items-center gap-2 border-b-4 border-transparent pb-1 peer-checked:border-lal peer-checked:font-bold peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-safran">
                <Sign kind={k} />
                {PLAN_LABELS[k]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {(kind === 'nafile' || kind === 'kaza') && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xl">
          <span>Hepsini birden:</span>
          {SETS.map(({ set, label }) => {
            const dates = suggestedDays(ramadan, today, set);
            if (!dates.length) return null;
            const all = dates.every((d) => kindsOn(d).includes(kind));
            return (
              <button
                key={set}
                className="bag"
                aria-pressed={all}
                onClick={() => change(dates, !all)}
              >
                {label}
                {all && ' (çıkar)'}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <div className="mt-6">
          <Notice tone="error">{error}</Notice>
        </div>
      )}

      <div className="mt-8 grid gap-12 lg:grid-cols-2">
        {monthsOf(ramadan, today).map(([month, dates]) => (
          <div key={month}>
            <h3 className="text-ara">{HIJRI_MONTHS[month - 1]}</h3>
            <p className="mb-4 mt-1 text-lg text-murekkep/85 lg:min-h-[3.5rem]">
              {ABOUT[month]}
            </p>
            <div className="grid grid-cols-7 gap-1 text-center">
              {WEEKDAYS.map((w) => (
                <span key={w} aria-hidden="true" className="pb-1 text-murekkep/80">
                  {w}
                </span>
              ))}
              {dates.map((date, i) => {
                const kinds = kindsOn(date);
                const fast = kinds.find((k) => k === 'nafile' || k === 'kaza');
                const holy = holyDayOn(date);
                const others = kinds.filter((k) => k !== fast);
                return (
                  <button
                    key={date}
                    style={
                      i === 0
                        ? { gridColumnStart: ((weekdayOf(date) + 6) % 7) + 1 }
                        : undefined
                    }
                    disabled={!canPlan(ramadan, date, today)}
                    aria-pressed={kinds.includes(kind)}
                    onClick={() => change([date], !kinds.includes(kind))}
                    className={`flex min-h-[4.5rem] flex-col items-center rounded-md px-0.5 pb-1 pt-1.5 leading-none transition-colors disabled:opacity-35 ${
                      fast === 'nafile'
                        ? 'bg-safran'
                        : fast === 'kaza'
                          ? 'bg-cini text-white'
                          : 'bg-kagit enabled:hover:bg-safran-acik'
                    } ${date === today ? 'ring-2 ring-murekkep' : ''} ${holy ? 'outline outline-2 -outline-offset-4 outline-lapis' : ''}`}
                  >
                    <span className="font-display text-2xl">{toHijri(date).day}</span>{' '}
                    <span className="mt-0.5 text-sm">
                      {day(date, { day: 'numeric', month: 'short' })}
                    </span>
                    <span className="sr-only">
                      {[
                        `${day(date, { weekday: 'long' })}, ${HIJRI_MONTHS[month - 1]}`,
                        holy?.name,
                        ...kinds.map((k) => PLAN_LABELS[k]),
                      ]
                        .filter(Boolean)
                        .join(', ')}
                    </span>
                    <span className="mt-1 flex gap-0.5">
                      {others.map((k) => (
                        <Sign key={k} kind={k} small />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>
            {dates.some((d) => holyDayOn(d)) && (
              <ul className="mt-4 space-y-1 text-lg">
                {dates.map((d) => {
                  const holy = holyDayOn(d);
                  return (
                    holy && (
                      <li key={d}>
                        <strong>{holy.name}</strong>, {longDay(d)} gecesi.{' '}
                        <Link href="/gunluk" className="bag">
                          Niyet ekle
                        </Link>
                      </li>
                    )
                  );
                })}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div aria-live="polite" className="mt-8 max-w-2xl space-y-3 text-xl">
        {next && (
          <p>
            <strong>Sıradaki:</strong> {longDay(next)}, {planText(kindsOn(next))}.
          </p>
        )}
        {fridays.length > 0 && (
          <p>
            {longDay(fridays[0])} tek başına duruyor. Yalnızca cuma günü nafile oruç hoş
            görülmemiş; perşembeyi ya da cumartesiyi de ekleyebilirsin.
          </p>
        )}
        {eve && (
          <p>
            Ramazan’dan bir iki gün önce nafile oruca başlanmaz (Buhari, Savm 14). Zaten
            alışkanlığın olan bir oruçsa sorun yok.
          </p>
        )}
      </div>

      <p className="mt-6 max-w-2xl text-lg text-murekkep/85">
        Bu iki ayda dilediğin kadar nafile oruç tutabilirsin, ama baştan sona aralıksız
        oruçlu geçirmenin dinî dayanağı yoktur. Kaynak:{' '}
        <a
          className="bag"
          href="https://kurul.diyanet.gov.tr/tr/fetva/uc-aylarin-dindeki-yeri-ve-bu-aylarda-oruc-tutmanin-hukmu/0193c42d-6c6a-78f0-f3a0-7d8958e74fb0"
        >
          Diyanet, Din İşleri Yüksek Kurulu
        </a>
        .
      </p>
    </section>
  );
}

const PATHS: Record<Exclude<PlanKind, 'nafile' | 'kaza'>, string> = {
  kuran: 'M2 4c3-1 6-1 8 1 2-2 5-2 8-1v11c-3-1-6-1-8 1-2-2-5-2-8-1Z',
  iyilik: 'M10 17C4 12 2 9 2 6.5a4 4 0 0 1 8-1 4 4 0 0 1 8 1C18 9 16 12 10 17Z',
  ziyaret: 'M10 2 1 10h3v8h12v-8h3Z',
};

/** Türün takvimdeki işareti: oruçlar gün rengidir, diğerleri küçük bir şekil. */
function Sign({ kind, small = false }: { kind: PlanKind; small?: boolean }) {
  const size = small ? 'h-3 w-3' : 'h-5 w-5';
  if (kind === 'nafile' || kind === 'kaza')
    return (
      <span
        aria-hidden="true"
        className={`${size} rounded ${kind === 'nafile' ? 'bg-safran' : 'bg-cini'}`}
      />
    );
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={size} fill="currentColor">
      <path d={PATHS[kind]} />
    </svg>
  );
}
