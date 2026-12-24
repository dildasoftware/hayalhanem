import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Veri yükleme durumu: data / error / loading + reload.
 * `load` her render'da değişebilir; yeniden yükleme yalnızca `key` değişince veya reload ile olur.
 */
export function useLoad<T>(load: () => Promise<T>, key = '') {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const loadRef = useRef(load);
  loadRef.current = load;
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    setLoading(true);
    setError(null);
    try {
      const result = await loadRef.current();
      if (request === latest.current) setData(result);
    } catch (err) {
      if (request === latest.current) setError(errorMessage(err));
    } finally {
      if (request === latest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload, key]);

  return { data, error, loading, reload };
}

/** Ağ hatasını kullanıcıya anlaşılır Türkçe mesaja çevirir. */
export function errorMessage(err: unknown): string {
  if (err instanceof TypeError)
    return 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.';
  return err instanceof Error ? err.message : 'Beklenmeyen bir hata oluştu.';
}
