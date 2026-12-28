/**
 * Sevdiğine mühürlü mektup: gönderen bağlantıyı kendi paylaşır, alan hesap açmadan
 * günü gelince okur. Günler İstanbul takvim günüdür.
 */

/** Bir kişinin aynı anda bekleyen mektup sayısı */
export const MAX_WAITING_GIFTS = 50;
/** Mektup en fazla kaç gün sonrasına bırakılabilir */
export const MAX_GIFT_DAYS = 3660;

export interface CreateGiftInput {
  /** Zarfın üstündeki hitap: "Canım annem" */
  to_name: string;
  /** İmza */
  from_name: string;
  content: string;
  /** Açılacağı takvim günü (YYYY-MM-DD) */
  opens_on: string;
}

/** Gönderenin gördüğü hâli */
export interface GiftLetter extends CreateGiftInput {
  id: string;
  /** Bağlantıdaki gizli kod: /m/<code> */
  code: string;
  /** Alıcının mührü ilk kırdığı an */
  opened_at: string | null;
  created_at: string;
}

/** Bağlantıyı açan herkesin gördüğü hâli */
export interface GiftView {
  to_name: string;
  from_name: string;
  opens_on: string;
  /** Günü gelene kadar null */
  content: string | null;
  /** Mektubu yazan kişi kendi bağlantısına bakıyor */
  is_mine: boolean;
}
