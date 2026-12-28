const KEY = 'hayalhanem-sade';

/** Sade görünüm: 3B sahne yerine aynı yerin resmi. Veri tasarrufu açıksa kendiliğinden. */
export function isSimpleView(): boolean {
  try {
    const choice = localStorage.getItem(KEY);
    if (choice) return choice === '1';
  } catch {
    // Depolama kapalıysa cihazın ayarına bakılır
  }
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  return !!connection?.saveData;
}

export function setSimpleView(on: boolean): void {
  try {
    localStorage.setItem(KEY, on ? '1' : '0');
  } catch {
    // Seçim saklanamazsa bu cihazda kalıcı olmaz
  }
}
