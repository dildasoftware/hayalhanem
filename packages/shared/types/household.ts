/** Bir hanede en fazla kaç kişi olabilir */
export const MAX_HOUSEHOLD = 8;
/** Açılmayı bekleyen en fazla ortak mektup */
export const MAX_OPEN_LETTERS = 5;
/** Davet bağlantısı kaç gün geçerli */
export const INVITE_DAYS = 7;

export interface HouseholdMember {
  id: string;
  name: string;
  joined_at: string;
  is_owner: boolean;
  is_me: boolean;
}

/** Paylaşılan hayal. Mektup, adım ve kategori bilerek yoktur; bunları yalnızca sahibi görür. */
export interface SharedDream {
  id: string;
  title: string;
  owner_name: string;
  is_mine: boolean;
  steps_done: number;
  fulfilled: boolean;
  created_at: string;
  /** Âmin diyenlerin adları, ilk diyenden başlayarak */
  amens: string[];
  my_amen: boolean;
}

export interface HouseholdLetter {
  id: string;
  title: string;
  /** Açılacağı takvim günü (YYYY-MM-DD) */
  opens_on: string;
  is_open: boolean;
  /** Sayfasını yazanların adları */
  writers: string[];
  i_wrote: boolean;
  can_delete: boolean;
}

export interface LetterPage {
  name: string;
  content: string;
  is_mine: boolean;
}

/** Açılana kadar `pages` yalnızca okuyanın kendi sayfasını içerir */
export interface HouseholdLetterDetail extends HouseholdLetter {
  pages: LetterPage[];
}

export interface Household {
  id: string;
  name: string;
  is_owner: boolean;
  /** Yalnızca hane sahibine gönderilir */
  invite: { code: string; expires_at: string } | null;
  members: HouseholdMember[];
  dreams: SharedDream[];
  letters: HouseholdLetter[];
}

/** Davet bağlantısını açan herkesin gördüğü bilgi */
export interface InvitePreview {
  name: string;
  owner_name: string;
  member_count: number;
}

/** Mektup, gününün başladığı andan itibaren açıktır. Günler İstanbul takvim günüdür. */
export const isLetterOpen = (opensOn: string, today: string): boolean => opensOn <= today;

/**
 * Bu kişi mektubu görebilir mi? Haneye sonradan katılan, o gelmeden önce açılmış
 * mektupları görmez; onlar kendisi yokken yazılmış ve okunmuştur.
 */
export const canSeeLetter = (opensOn: string, joinedOn: string): boolean =>
  opensOn > joinedOn;

/** Sayfalardan okuyanın görebileceklerini seçer: açılmadan önce yalnızca kendi sayfası. */
export function readablePages<T extends { user_id: string }>(
  pages: T[],
  me: string,
  open: boolean,
): T[] {
  return open ? pages : pages.filter((p) => p.user_id === me);
}
