'use client';

import { useState } from 'react';
import {
  addDays,
  daysBetween,
  lanternQuestion,
  type Ramadan,
  type RamadanBook,
} from '@hayalhanem/shared';
import { saveLantern } from '../../lib/api';
import { formatDate } from '../../lib/date';
import EntryForm from '../journal/EntryForm';

/** Yazılan akşamlar. Yazılmayanlar listede eksik gibi durmaz, istenirse seçilip yazılır. */
export default function Evenings({
  ramadan,
  today,
  lanterns,
  onChange,
}: {
  ramadan: Ramadan;
  today: string;
  lanterns: RamadanBook['lanterns'];
  onChange: () => Promise<void>;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const dayOf = (date: string) => daysBetween(ramadan.start, date) + 1;
  const written = new Set(lanterns.map((l) => l.entry_date));
  const free = Array.from({ length: ramadan.days }, (_, i) =>
    addDays(ramadan.start, i),
  ).filter((d) => d < today && !written.has(d));

  if (!lanterns.length && !free.length) return null;
  return (
    <section aria-labelledby="evenings-heading" className="max-w-3xl">
      <h2 id="evenings-heading" className="text-baslik">
        Akşamların
      </h2>
      {lanterns.length === 0 ? (
        <p className="mt-4 text-xl">
          Yazdığın her akşam, sorusuyla birlikte burada duracak.
        </p>
      ) : (
        <ol className="mt-8 space-y-9">
          {[...lanterns].reverse().map((l) => (
            <li key={l.id}>
              <p>
                {dayOf(l.entry_date)}. akşam, {formatDate(l.entry_date)}
              </p>
              <h3 className="text-xl font-bold">
                {lanternQuestion(dayOf(l.entry_date))}
              </h3>
              <p className="mt-1 whitespace-pre-wrap break-words text-2xl leading-relaxed">
                {l.content}
              </p>
            </li>
          ))}
        </ol>
      )}

      {free.length > 0 && (
        <div className="mt-10 space-y-5 bg-kagit p-6 md:p-9">
          <label className="block text-xl">
            <span className="mb-1.5 block font-bold">Geçmiş bir akşamı yaz</span>
            <select
              value={picked ?? ''}
              onChange={(e) => setPicked(e.target.value || null)}
              className="w-full rounded-md border-2 border-murekkep/25 bg-kagit px-4 py-3 sm:w-auto"
            >
              <option value="">Akşam seç</option>
              {free.map((d) => (
                <option key={d} value={d}>
                  {dayOf(d)}. akşam, {formatDate(d)}
                </option>
              ))}
            </select>
          </label>
          {picked && (
            <EntryForm
              key={picked}
              label={lanternQuestion(dayOf(picked))}
              maxLength={1000}
              draftKey={`kandil-${picked}`}
              submitLabel="Kandili bırak"
              onSave={async (content) => {
                await saveLantern(picked, content);
                setPicked(null);
                await onChange();
              }}
            />
          )}
        </div>
      )}
    </section>
  );
}
