import type { DreamCategory } from '@hayalhanem/shared';

/** Üst menü ve mobil menü */
export const NAV_LINKS = [
  { href: '/dashboard', label: 'Hayallerim' },
  { href: '/gunluk', label: 'Günlüğüm' },
  { href: '/ilham', label: 'İlham' },
  { href: '/abonelik', label: 'Planlar' },
];

/** Category icon mappings using emoji for simplicity */
export const CATEGORY_ICONS: Record<DreamCategory, string> = {
  kariyer: '💼',
  aile: '👨‍👩‍👧‍👦',
  saglik: '🏥',
  maddi: '💰',
  manevi: '🤲',
  egitim: '📚',
  diger: '✨',
};
