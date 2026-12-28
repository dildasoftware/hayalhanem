/** Dream category options */
export type DreamCategory =
  | 'kariyer'
  | 'aile'
  | 'saglik'
  | 'maddi'
  | 'manevi'
  | 'egitim'
  | 'diger';

/** Dream lifecycle status */
export type DreamStatus = 'active' | 'fulfilled' | 'abandoned';

/** Reminder response from user */
export type ReminderResponse = 'yes' | 'partial' | 'no' | 'no_response';

/** Dream record from database */
export interface Dream {
  id: string;
  user_id: string;
  title: string;
  content: string;
  category: DreamCategory;
  remind_intervals: number[];
  remind_at: string[];
  next_remind_at: string | null;
  reminded_count: number;
  status: DreamStatus;
  fulfilled_at: string | null;
  is_private: boolean;
  tags: string[];
  /** Hayale giden adımların sayısı ve tamamlananları */
  steps_total: number;
  steps_done: number;
  /** Paylaşıldığı hane; boşsa hayali yalnızca sahibi görür */
  household_id: string | null;
  created_at: string;
}

/** Input for creating a new dream */
export interface CreateDreamInput {
  title: string;
  content: string;
  category: DreamCategory;
  remind_intervals?: number[];
  is_private?: boolean;
  tags?: string[];
}

/** Input for updating dream fulfillment */
export interface FulfillDreamInput {
  response: ReminderResponse;
  note?: string;
}

/** Dream category label mapping (Turkish) */
export const DREAM_CATEGORY_LABELS: Record<DreamCategory, string> = {
  kariyer: 'Kariyer',
  aile: 'Aile',
  saglik: 'Sağlık',
  maddi: 'Maddi',
  manevi: 'Manevi',
  egitim: 'Eğitim',
  diger: 'Diğer',
};

/** Dream status label mapping (Turkish) */
export const DREAM_STATUS_LABELS: Record<DreamStatus, string> = {
  active: 'Aktif',
  fulfilled: 'Gerçekleşti',
  abandoned: 'Bırakıldı',
};
