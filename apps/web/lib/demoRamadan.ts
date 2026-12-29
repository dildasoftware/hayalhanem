/**
 * @module lib/demoRamadan
 * Demo modunda Ramazan defteri. Ramazan gelmeden görülebilsin diye sayfada gün seçilebilir;
 * seçilen günden önceki akşamlara "(örnek)" cümleler konur, bunlar kaydedilmez.
 */

import {
  addDays,
  canWriteLantern,
  ramadanOn,
  type JournalEntry,
  type RamadanBook,
} from '@hayalhanem/shared';
import { isPreviewDay } from './date';

export interface DemoRamadanLetter {
  hijri_year: number;
  written_at: string;
  content: string;
}

const SAMPLES = [
  'Sofraya bir tabak fazla koyduk, komşumuz geldi.',
  'Annemle eski Ramazanları konuştuk.',
  'Bugün yorgundum ama akşam serinliği iyi geldi.',
  'Uzun zamandır aramadığım bir arkadaşımı aradım.',
];

interface Db {
  journal: JournalEntry[];
  ramadanLetter: DemoRamadanLetter | null;
  ramadanSteps: string[];
}

export function demoRamadan(
  db: Db,
  request: {
    method: string;
    path: string[];
    body: { content?: string };
    today: string;
    now: string;
  },
  newEntry: (date: string, content: string) => JournalEntry,
  fail: (message: string) => never,
): RamadanBook | undefined {
  const { method, path, body, today, now } = request;
  const ramadan = ramadanOn(today) ?? fail('Ramazan takvimi henüz girilmedi.');
  const open = ramadan.stage === 'after';

  if (method === 'GET') {
    const lanterns = db.journal.filter(
      (e) =>
        e.lantern &&
        e.entry_date >= ramadan.start &&
        e.entry_date < ramadan.bayram &&
        e.entry_date <= today,
    );
    if (isPreviewDay())
      for (let i = 0; i < ramadan.days; i++) {
        const date = addDays(ramadan.start, i);
        if (date >= today || lanterns.some((l) => l.entry_date === date)) continue;
        lanterns.push({
          ...newEntry(date, `${SAMPLES[i % SAMPLES.length]} (örnek)`),
          id: `ornek-${i}`,
        });
      }
    const letter =
      db.ramadanLetter?.hijri_year === ramadan.hijriYear ? db.ramadanLetter : null;
    return {
      lanterns: lanterns.sort((a, b) => a.entry_date.localeCompare(b.entry_date)),
      letter: letter && {
        written_at: letter.written_at,
        content: open ? letter.content : null,
      },
      prep: db.ramadanSteps,
    };
  }

  if (path[0] === 'lantern') {
    if (!canWriteLantern(ramadan, path[1], today))
      fail('Yalnızca Ramazan’ın gelmiş günlerine yazabilirsin.');
    const old = db.journal.find((e) => e.lantern && e.entry_date === path[1]);
    if (old) Object.assign(old, { content: body.content, updated_at: now });
    else db.journal.push(newEntry(path[1], body.content!));
    return;
  }

  if (path[0] === 'prep') {
    db.ramadanSteps = db.ramadanSteps.filter((s) => s !== path[1]);
    if (method === 'PUT') db.ramadanSteps.push(path[1]);
    return;
  }

  if (open) fail('Bayram geldi, mektup artık değiştirilemez.');
  db.ramadanLetter =
    method === 'DELETE'
      ? null
      : { hijri_year: ramadan.hijriYear, written_at: now, content: body.content! };
}
