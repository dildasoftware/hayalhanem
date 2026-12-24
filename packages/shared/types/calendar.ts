/**
 * Hicri takvim ve dini günler.
 *
 * Tüm tarihler takvim günüdür: 'YYYY-MM-DD' (saat dilimi içermez).
 */

export interface HijriDate {
  year: number;
  /** 1 = Muharrem … 12 = Zilhicce */
  month: number;
  day: number;
  /** "15 Recep 1448" */
  label: string;
}

export const HIJRI_MONTHS = [
  'Muharrem',
  'Safer',
  'Rebiülevvel',
  'Rebiülahir',
  'Cemaziyelevvel',
  'Cemaziyelahir',
  'Recep',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
] as const;

const hijriFormat = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  timeZone: 'UTC',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

/**
 * Miladi takvim gününün hicri karşılığı (Ümmülkura hesabı).
 * Diyanet takviminin 2027 ay başlarıyla karşılaştırılarak doğrulandı (bkz. testler);
 * sonraki yıllarda nadiren bir gün fark olabilir.
 */
export function toHijri(date: string): HijriDate {
  const parts = hijriFormat.formatToParts(new Date(`${date}T12:00:00Z`));
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const [year, month, day] = [get('year'), get('month'), get('day')];
  return { year, month, day, label: `${day} ${HIJRI_MONTHS[month - 1]} ${year}` };
}

export interface HolyDay {
  date: string;
  name: string;
  /** Kandiller ve Kadir Gecesi: verilen günün akşamı idrak edilir */
  isNight: boolean;
}

/**
 * Diyanet İşleri Başkanlığı dini günler takvimi.
 * Hesapla üretilmez: hicri ay başındaki bir günlük fark Regaib'i bir hafta kaydırabilir.
 * HER YIL Diyanet yeni takvimi yayımlayınca buraya eklenmelidir.
 */
export const HOLY_DAYS: readonly HolyDay[] = [
  { date: '2026-12-10', name: 'Regaib Kandili', isNight: true },
  { date: '2027-01-04', name: 'Miraç Kandili', isNight: true },
  { date: '2027-01-22', name: 'Berat Kandili', isNight: true },
  { date: '2027-02-08', name: 'Ramazan Başlangıcı', isNight: false },
  { date: '2027-03-05', name: 'Kadir Gecesi', isNight: true },
  { date: '2027-03-09', name: 'Ramazan Bayramı', isNight: false },
  { date: '2027-05-15', name: 'Arefe Günü', isNight: false },
  { date: '2027-05-16', name: 'Kurban Bayramı', isNight: false },
  { date: '2027-06-06', name: 'Hicri Yılbaşı', isNight: false },
  { date: '2027-06-15', name: 'Aşure Günü', isNight: false },
  { date: '2027-08-13', name: 'Mevlid Kandili', isNight: true },
  { date: '2027-11-29', name: 'Üç Ayların Başlangıcı', isNight: false },
  { date: '2027-12-02', name: 'Regaib Kandili', isNight: true },
  { date: '2027-12-24', name: 'Miraç Kandili', isNight: true },
];

export function holyDayOn(date: string): HolyDay | null {
  return HOLY_DAYS.find((d) => d.date === date) ?? null;
}

/** Verilen gün dahil, sıradaki dini gün. Liste bittiyse null. */
export function nextHolyDay(date: string): HolyDay | null {
  return HOLY_DAYS.find((d) => d.date >= date) ?? null;
}

/** Takvim gününe gün ekler (negatif olabilir). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** İki takvim günü arasındaki fark (to - from). */
export function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / 86_400_000,
  );
}

/** 0 = Pazar … 6 = Cumartesi */
export function weekdayOf(date: string): number {
  return new Date(`${date}T12:00:00Z`).getUTCDay();
}
