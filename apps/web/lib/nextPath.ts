/** Girişten sonra dönülecek adres. Yalnızca site içi: '//site.com' dış adrestir. */
export function nextPath(value: string | null | undefined): string | null {
  return value && /^\/(?![/\\])/.test(value) ? value : null;
}

/** Giriş ve kayıt sayfaları arasında geçerken dönüş adresini korur */
export function withNext(href: string, value: string | string[] | undefined): string {
  const next = nextPath(typeof value === 'string' ? value : null);
  return next ? `${href}?devam=${encodeURIComponent(next)}` : href;
}
