import { addDays, daysBetween, HOLY_DAYS, toHijri } from './calendar';
import type { DayPlan } from './dayPlan';
import type { JournalEntry } from './journal';

/**
 * Ramazan defteri: her akşam bir cümle, göle bir kandil; bayram sabahı açılan bir mektup.
 * Kandil ibadeti değil yazılan cümleyi sayar; yazılmayan gün eksik diye gösterilmez.
 */
export interface Ramadan {
  /** İlk gün, YYYY-MM-DD */
  start: string;
  /** Bayramın ilk günü; defterdeki mektup bu sabah açılır */
  bayram: string;
  /** 29 ya da 30 */
  days: number;
  hijriYear: number;
  stage: 'before' | 'during' | 'after';
  /** Ramazan içindeyken kaçıncı gün (1'den başlar) */
  day: number | null;
}

/** Menüde ve panelde Ramazan'dan kaç gün önce görünmeye başlar, bayramdan kaç gün sonra kalkar */
export const RAMADAN_LEAD_DAYS = 60;
const RAMADAN_TAIL_DAYS = 14;

/** Diyanet listesindeki Ramazanlar (başlangıç ve onu izleyen bayram) */
const PERIODS = HOLY_DAYS.filter((d) => d.name === 'Ramazan Başlangıcı').flatMap((d) => {
  const bayram = HOLY_DAYS.find((b) => b.name === 'Ramazan Bayramı' && b.date > d.date);
  return bayram ? [{ start: d.date, bayram: bayram.date }] : [];
});

/** O güne göre sıradaki, içinde bulunulan ya da son geçen Ramazan */
export function ramadanOn(today: string): Ramadan | null {
  const period =
    PERIODS.filter((p) => addDays(p.start, -RAMADAN_LEAD_DAYS) <= today).at(-1) ??
    PERIODS[0];
  if (!period) return null;
  const { start, bayram } = period;
  const stage = today < start ? 'before' : today < bayram ? 'during' : 'after';
  return {
    start,
    bayram,
    days: daysBetween(start, bayram),
    hijriYear: toHijri(start).year,
    stage,
    day: stage === 'during' ? daysBetween(start, today) + 1 : null,
  };
}

/** Ramazan yaklaşırken, içinde ve bayramdan hemen sonra */
export function isRamadanSeason(ramadan: Ramadan, today: string): boolean {
  return (
    addDays(ramadan.start, -RAMADAN_LEAD_DAYS) <= today &&
    today <= addDays(ramadan.bayram, RAMADAN_TAIL_DAYS)
  );
}

/** Ramazan'ın gelmiş günlerinden biri mi? Yazı yalnızca bunlara eklenir. */
export function canWriteLantern(ramadan: Ramadan, date: string, today: string): boolean {
  return ramadan.start <= date && date < ramadan.bayram && date <= today;
}

/** Her akşamın sorusu */
const QUESTIONS = [
  'İlk iftarda aklından ne geçti?',
  'Bugün sofranda kim vardı?',
  'Bugün neye şükrettin?',
  'Bugün kimin hâlini sordun, ya da sormak istedin?',
  'Bugün seni ne sakinleştirdi?',
  'Çocukluğundaki Ramazanlardan aklında ne kaldı?',
  'Bugün kime teşekkür etmek isterdin?',
  'Bugün neyi yarıda bıraktın, yarın nereden başlayacaksın?',
  'Bugün kimi özledin?',
  'İlk on gün geride kaldı. Sende ne değişti?',
  'Bugün hangi küçük şey seni sevindirdi?',
  'Bugün birine nasıl bir iyilik yapabildin?',
  'Bugün sabrını ne sınadı?',
  'Bugün hangi hayalin aklına düştü?',
  'Ayın yarısındasın. Kendine ne söylemek istersin?',
  'Bugün kimden özür dilemek isterdin?',
  'Bugün evinde en çok neyi sevdin?',
  'Bugün aklında kalan bir söz var mı?',
  'Bu akşam kimin için dua ettin?',
  'Son on gün başlıyor. Neye daha çok vakit ayırmak istersin?',
  'Bugün neyi fazla dert ettin?',
  'Bugün neyi affedebildin?',
  'Bugün kiminle daha uzun oturmak isterdin?',
  'Bugün gökyüzüne baktın mı, ne gördün?',
  'Bu Ramazan seni en çok ne şaşırttı?',
  'Bu gece en çok neyi diliyorsun?',
  'Bayramda ilk kimi arayacaksın?',
  'Bu aydan neyi yanında götürmek istersin?',
  'Son iftarın ardından içinde ne kaldı?',
  'Bu Ramazan’a bir ad versen ne olurdu?',
];

/** Ramazan'ın `day`. akşamının sorusu; ay 29 da çekse son akşam sorusu yerinde kalır */
export function lanternQuestion(day: number): string {
  return QUESTIONS[day - 1] ?? QUESTIONS[QUESTIONS.length - 1];
}

/** GET /api/ramadan */
export interface RamadanBook {
  /** Kandil bırakılan akşamlar, eskiden yeniye */
  lanterns: Pick<JournalEntry, 'id' | 'entry_date' | 'content'>[];
  /** Bayram mektubu. İçeriği bayram sabahına kadar sahibine bile dönmez. */
  letter: { written_at: string; content: string | null } | null;
  /** Tamamlanan hazırlık adımlarının anahtarları (ramadanPrep) */
  prep: string[];
  /** Üç aylar planı: Ramazan'dan önceki günlere işaretlenenler */
  plan: DayPlan[];
}
