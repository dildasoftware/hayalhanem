/** Inspiration source type */
export type InspirationSourceType = 'quran' | 'hadith' | 'scholar' | 'dua';

/** Inspiration content category */
export type InspirationCategory =
  | 'sabir'
  | 'tevekkul'
  | 'dua'
  | 'niyet'
  | 'hayirli_serli'
  | 'sukur'
  | 'umut'
  | 'sebat';

/** Inspiration record from database */
export interface Inspiration {
  id: string;
  text: string;
  arabic_text: string | null;
  source: string;
  source_type: InspirationSourceType;
  category: InspirationCategory;
  used_count: number;
  is_active: boolean;
  /** Metin ve künye kaynak eserle karşılaştırıldı */
  verified: boolean;
  created_at: string;
}

/** Daily inspiration record */
export interface DailyInspiration {
  id: string;
  date: string;
  inspiration_id: string;
  inspiration?: Inspiration;
  created_at: string;
}

/** Inspiration category labels (Turkish) */
export const INSPIRATION_CATEGORY_LABELS: Record<InspirationCategory, string> = {
  sabir: 'Sabır',
  tevekkul: 'Tevekkül',
  dua: 'Dua',
  niyet: 'Niyet',
  hayirli_serli: 'Hayırlı & Şerli',
  sukur: 'Şükür',
  umut: 'Umut',
  sebat: 'Sebat',
};

/** Inspiration source type labels (Turkish) */
export const INSPIRATION_SOURCE_LABELS: Record<InspirationSourceType, string> = {
  quran: 'Kur\'an-ı Kerim',
  hadith: 'Hadis-i Şerif',
  scholar: 'Alim Sözü',
  dua: 'Dua',
};
