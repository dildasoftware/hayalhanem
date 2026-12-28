/** Demo modunda Ramazan sayfasının önizlediği gün; gerçek modda hep boştur */
let previewDay: string | null = null;
export const setPreviewDay = (day: string | null): void => {
  previewDay = day;
};
export const isPreviewDay = (): boolean => previewDay !== null;

/** Kullanıcının bugünü (İstanbul takvim günü), YYYY-MM-DD. API de aynı günü esas alır. */
export function todayIstanbul(): string {
  if (previewDay) return previewDay;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(
    new Date(),
  );
}

/** "24 Aralık 2026". Takvim günü ('YYYY-MM-DD') veya zaman damgası kabul eder. */
export function formatDate(value: string): string {
  const isCalendarDay = value.length === 10;
  return new Date(isCalendarDay ? `${value}T12:00:00Z` : value).toLocaleDateString(
    'tr-TR',
    {
      timeZone: isCalendarDay ? 'UTC' : 'Europe/Istanbul',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    },
  );
}
