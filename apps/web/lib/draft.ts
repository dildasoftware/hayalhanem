/** Ana sayfada yazılan hayali, giriş/kayıt adımından geçip yazma sayfasına taşır. */
const KEY = 'hayalhanem-taslak';

export function saveDraftTitle(title: string): void {
  try {
    sessionStorage.setItem(KEY, title);
  } catch {
    // Depolama kapalıysa başlık yeniden yazılır
  }
}

export function takeDraftTitle(): string {
  try {
    const title = sessionStorage.getItem(KEY) ?? '';
    sessionStorage.removeItem(KEY);
    return title;
  } catch {
    return '';
  }
}
