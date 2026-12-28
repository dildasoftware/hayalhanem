import { useEffect, useRef, useState } from 'react';

/** Ana sayfada yazılan hayali, giriş/kayıt adımından geçip yazma sayfasına taşır. */
const KEY = 'hayalhanem-taslak';
/** Kaydedilmemiş yazılar; yalnızca bu cihazda durur, kaydedince ya da çıkışta silinir */
const PREFIX = 'hayalhanem-yazi:';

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

function write(key: string, text: string): void {
  try {
    if (text) localStorage.setItem(PREFIX + key, text);
    else localStorage.removeItem(PREFIX + key);
  } catch {
    // Depolama kapalıysa yazı yalnızca ekranda durur
  }
}

export function clearDrafts(): void {
  try {
    for (const key of Object.keys(localStorage))
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
  } catch {
    // Depolama kapalıysa silinecek bir şey de yok
  }
}

/**
 * Yazarken sayfa kapanır, telefon kilitlenir ya da bağlantı koparsa metin kaybolmaz.
 * `key` verilmezse yalnızca state gibi davranır. Boş metin taslağı siler.
 */
export function useDraft(
  key: string | undefined,
  initial = '',
): [text: string, setText: (text: string) => void, restored: boolean] {
  const [text, setText] = useState(initial);
  const [restored, setRestored] = useState(false);
  const start = useRef(initial);

  useEffect(() => {
    if (!key) return;
    try {
      const saved = localStorage.getItem(PREFIX + key);
      if (saved && saved !== start.current) {
        setText(saved);
        setRestored(true);
      }
    } catch {
      // Depolama kapalı
    }
  }, [key]);

  const change = (next: string) => {
    setText(next);
    setRestored(false);
    if (key) write(key, next === start.current ? '' : next);
  };
  return [text, change, restored];
}
