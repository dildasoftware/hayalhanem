'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  addDays,
  daysBetween,
  holyDayOn,
  lanternQuestion,
  ramadanOn,
  type Ramadan,
  type RamadanBook,
} from '@hayalhanem/shared';
import { useNow } from '../../hooks/useNow';
import { useLoad } from '../../hooks/useLoad';
import { getRamadanBook, saveLantern } from '../../lib/api';
import { formatDate, setPreviewDay, todayIstanbul } from '../../lib/date';
import { hourAt } from '../../lib/seasons';
import { isDemoMode } from '../../lib/supabase';
import EntryForm from '../journal/EntryForm';
import Notice from '../ui/Notice';
import World from '../world/World';
import Evenings from './Evenings';
import MonthsPlan from './MonthsPlan';
import Preparation from './Preparation';
import RamadanLetter from './RamadanLetter';

/** Ramazan defteri: göldeki kandiller, bu akşamın sorusu, bayram mektubu. */
export default function RamadanPage() {
  const [today, setToday] = useState<string | null>(null);
  useEffect(() => {
    setToday(todayIstanbul());
    return () => setPreviewDay(null);
  }, []);
  const ramadan = today ? ramadanOn(today) : null;

  if (!today) return <div className="min-h-svh bg-gece" />;
  if (!ramadan)
    return (
      <p className="sayfa py-40 text-xl">
        Ramazan takvimi henüz girilmedi. Yeni tarihler açıklanınca defterin burada olacak.
      </p>
    );
  return (
    <>
      {/* Gün değişince ay evresi ve kandiller baştan kurulur */}
      <Book key={today} today={today} ramadan={ramadan} />
      {isDemoMode && (
        <Preview
          ramadan={ramadan}
          today={today}
          onPick={(day) => {
            setPreviewDay(day);
            setToday(todayIstanbul());
            scrollTo({ top: 0 });
          }}
        />
      )}
    </>
  );
}

function Book({ today, ramadan }: { today: string; ramadan: Ramadan }) {
  const { stage, day, days, start, bayram } = ramadan;
  const { data, error, reload } = useLoad(async () => (await getRamadanBook()).data!);
  const [editing, setEditing] = useState(false);
  const now = useNow();
  // Kandiller gündüz sönük kalır; sayfa gündüz de akşama açılır. Bayram sabahı ise seherdir.
  const real = now && hourAt(now.hour);
  const hour = stage === 'after' ? 'seher' : real === 'gunduz' ? 'aksam' : real;

  const count = data?.lanterns.length ?? 0;
  const lanterns = useMemo(
    // Ramazan gelmeden göl, ay sonunda nasıl görüneceğini gösterir
    () => ({ count: stage === 'before' ? days : count, total: days }),
    [stage, count, days],
  );
  const tonight = data?.lanterns.find((l) => l.entry_date === today);
  const holy = holyDayOn(today);

  const save = async (content: string) => {
    await saveLantern(today, content);
    setEditing(false);
    await reload();
  };

  return (
    <>
      <section className="gece relative min-h-svh overflow-hidden bg-gece text-white">
        <World
          view="kandil"
          hour={hour ?? undefined}
          lanterns={data ? lanterns : undefined}
          // 3B açılmasa da anlatılan hilal görünsün
          poster={stage === 'before' ? '/dunya/kandil.webp' : undefined}
        />
        <div className="perde pointer-events-none absolute inset-0" />
        <div className="sayfa pointer-events-none relative pb-[46svh] pt-28 md:pb-24">
          <div className="max-w-md space-y-5 text-xl [&_:is(a,button,textarea)]:pointer-events-auto [&_button[type=button]]:text-white">
            <h1 className="text-baslik">
              {stage === 'before'
                ? `Ramazan’a ${daysBetween(today, start)} gün var`
                : stage === 'during'
                  ? `Ramazan’ın ${day}. günü`
                  : daysBetween(bayram, today) < 3
                    ? 'Bayramın mübarek olsun'
                    : 'Ramazan defterin'}
            </h1>
            {holy && stage === 'during' && holy.date !== start && (
              <p className="text-2xl text-safran-acik">Bu gece {holy.name}</p>
            )}
            {error ? (
              <Notice tone="error" onRetry={reload}>
                {error}
              </Notice>
            ) : !data ? (
              <p>Defterin açılıyor…</p>
            ) : stage === 'before' ? (
              <p>
                {formatDate(start)} akşamından başlayarak her akşam bir cümle yazacak,
                göle bir kandil bırakacaksın. Ay sonunda kandillerin suda böyle bir hilal
                çizecek. O güne kadar Recep ve Şaban’ı aşağıdaki takvimle planla.
              </p>
            ) : stage === 'after' ? (
              <p>
                {count > 0
                  ? `Bu Ramazan göle ${count} kandil bıraktın. Hepsi aşağıda, defterinde.`
                  : 'Bu Ramazan göle kandil bırakmadın. Yine de istediğin akşamı aşağıdan yazabilirsin.'}
              </p>
            ) : tonight && !editing ? (
              <div aria-live="polite" className="space-y-3">
                <p className="whitespace-pre-wrap break-words text-2xl">
                  “{tonight.content}”
                </p>
                <p>
                  Bu akşamın kandili gölde.{' '}
                  {count === 1 ? 'İlk kandilin.' : `Artık ${count} kandilin var.`}
                </p>
                <button className="bag" onClick={() => setEditing(true)}>
                  Cümleni değiştir
                </button>
              </div>
            ) : (
              <>
                <EntryForm
                  key={tonight?.id ?? 'yeni'}
                  label={lanternQuestion(day!)}
                  initial={tonight?.content}
                  maxLength={1000}
                  draftKey={tonight ? undefined : `kandil-${today}`}
                  submitLabel={tonight ? 'Kaydet' : 'Kandili bırak'}
                  onCancel={tonight ? () => setEditing(false) : undefined}
                  onSave={save}
                />
                <p>Yazdığını yalnızca sen görürsün.</p>
              </>
            )}
          </div>
        </div>
      </section>

      {data && (
        <div className="sayfa space-y-20 py-16 md:py-24">
          {stage === 'after' ? (
            <>
              <RamadanLetter ramadan={ramadan} letter={data.letter} onChange={reload} />
              <Evenings
                ramadan={ramadan}
                today={today}
                lanterns={data.lanterns}
                onChange={reload}
              />
            </>
          ) : (
            <>
              {stage === 'before' && (
                <MonthsPlan ramadan={ramadan} today={today} initial={data.plan} />
              )}
              {stage === 'before' && (
                <Preparation ramadan={ramadan} today={today} initial={data.prep} />
              )}
              {stage === 'during' && (
                <Evenings
                  ramadan={ramadan}
                  today={today}
                  lanterns={data.lanterns}
                  onChange={reload}
                />
              )}
              <RamadanLetter ramadan={ramadan} letter={data.letter} onChange={reload} />
            </>
          )}
        </div>
      )}
    </>
  );
}

/** Yalnızca demo modunda: Ramazan gelmeden günleri gezdirir. */
function Preview({
  ramadan,
  today,
  onPick,
}: {
  ramadan: Ramadan;
  today: string;
  onPick: (day: string | null) => void;
}) {
  const days = [
    { label: 'Bugün', day: null },
    { label: '3 hafta kala', day: addDays(ramadan.start, -21) },
    { label: '1. akşam', day: ramadan.start },
    { label: '14. akşam', day: addDays(ramadan.start, 13) },
    { label: 'Son akşam', day: addDays(ramadan.bayram, -1) },
    { label: 'Bayram sabahı', day: ramadan.bayram },
  ];
  return (
    <section className="bg-ay" aria-labelledby="preview-heading">
      <div className="sayfa border-t-2 border-murekkep/15 py-10 text-xl">
        <h2 id="preview-heading" className="font-bold">
          Deneme modu: başka bir günü gör
        </h2>
        <p className="mt-1">
          Geçmiş akşamlara örnek cümleler konur, bunlar kaydedilmez. Kendi yazdıkların
          kalır.
        </p>
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {days.map(({ label, day }) => (
            <button
              key={label}
              className="bag aria-[current=date]:font-bold aria-[current=date]:no-underline"
              aria-current={day === today ? 'date' : undefined}
              onClick={() => onPick(day)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
