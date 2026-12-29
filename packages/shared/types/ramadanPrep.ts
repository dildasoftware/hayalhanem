import { daysBetween } from './calendar';
import type { Ramadan } from './ramadan';

/**
 * Ramazan'a hazırlık: altı hafta, her hafta gönül için bir, beden için bir adım.
 * İbadet sayılmaz, puan ve "geride kaldın" yoktur; geç gelen istediği haftadan başlar.
 *
 * Beden adımları genel bilgidir, kaynakları sayfada yazar. Rakamlı hedef (kilo, litre, öğün
 * ya da saat) ve aç kalma önerisi EKLENMEZ: herkese uymaz, bazılarına zarar verir.
 */
export interface PrepStep {
  /** Veritabanında saklanır, değiştirilmez */
  key: string;
  title: string;
  text: string;
}

export interface PrepWeek {
  /** Ramazan'a kaç hafta kala (6'dan 1'e) */
  left: number;
  title: string;
  heart: PrepStep;
  body: PrepStep;
  verse: { arabic: string; text: string; source: string };
}

export const PREP_WEEKS: PrepWeek[] = [
  {
    left: 6,
    title: 'Niyet',
    heart: {
      key: 'niyet',
      title: 'Bu Ramazan’dan ne umduğunu yaz',
      text: 'Tek bir şey yeter. Aşağıdaki bayram mektubuna yazarsan bayram sabahı karşına çıkar.',
    },
    body: {
      key: 'doktor',
      title: 'Oruç sana uygun mu, doktoruna sor',
      text: 'Süren bir hastalığın ya da düzenli ilacın varsa, hamileysen ya da emziriyorsan şimdi sor. İlaç saatini ve dozunu kendi başına değiştirme.',
    },
    verse: {
      arabic:
        'يَا أَيُّهَا الَّذِينَ آمَنُوا كُتِبَ عَلَيْكُمُ الصِّيَامُ كَمَا كُتِبَ عَلَى الَّذِينَ مِنْ قَبْلِكُمْ لَعَلَّكُمْ تَتَّقُونَ',
      text: 'Ey iman edenler! Oruç, sizden öncekilere farz kılındığı gibi size de farz kılındı; umulur ki korunursunuz.',
      source: 'Bakara Suresi, 183',
    },
  },
  {
    left: 5,
    title: 'Kalan oruçlar',
    heart: {
      key: 'kaza',
      title: 'Kalan oruçların varsa günlerini seç',
      text: 'Geçen Ramazan’dan tutamadıkların için takvimine bak. Nasıl yapacağından emin değilsen Diyanet’in 190 hattına sorabilirsin.',
    },
    body: {
      key: 'su',
      title: 'Suyu gününe yay',
      text: 'Susamayı bekleme, bardağını gözünün önünde tut. Doktorun sıvını kısıtladıysa onun dediği geçerli.',
    },
    verse: {
      arabic:
        'كَانَ يَكُونُ عَلَىَّ الصَّوْمُ مِنْ رَمَضَانَ، فَمَا أَسْتَطِيعُ أَنْ أَقْضِيَ إِلاَّ فِي شَعْبَانَ',
      text: 'Hz. Âişe anlatıyor: Ramazan’dan kalan oruç borcum olurdu, onu ancak Şaban ayında kaza edebilirdim.',
      source: 'Buhari, Savm 40',
    },
  },
  {
    left: 4,
    title: 'Kur’an',
    heart: {
      key: 'kuran',
      title: 'Her gün birkaç satır Kur’an’a ayır',
      text: 'Meal de olur. Çok olması gerekmez, aynı saatte olması kolaylaştırır.',
    },
    body: {
      key: 'sofra',
      title: 'Sofranı sadeleştir',
      text: 'Kızartma yerine haşlama, fırın ya da ızgarayı dene. İftarda mideni yormayacak yemekleri şimdiden bul.',
    },
    verse: {
      arabic:
        'شَهْرُ رَمَضَانَ الَّذِي أُنْزِلَ فِيهِ الْقُرْآنُ هُدًى لِلنَّاسِ وَبَيِّنَاتٍ مِنَ الْهُدَىٰ وَالْفُرْقَانِ',
      text: 'Ramazan ayı, insanlara yol gösteren, doğruyu yanlıştan ayıran açık deliller olarak Kur’an’ın indirildiği aydır.',
      source: 'Bakara Suresi, 185',
    },
  },
  {
    left: 3,
    title: 'Gönül almak',
    heart: {
      key: 'helallik',
      title: 'Aranın açıldığı birini ara',
      text: 'Kısa bir “nasılsın” yeter. Seni inciten, güvende hissetmediğin birini aramak zorunda değilsin.',
    },
    body: {
      key: 'kafein',
      title: 'Çayı kahveyi yavaş yavaş azalt',
      text: 'Birden kesmek ilk oruç günlerinde baş ağrısı yapabilir. Birkaç günde bir, bir bardak eksilt.',
    },
    verse: {
      arabic: 'فَمَنْ عَفَا وَأَصْلَحَ فَأَجْرُهُ عَلَى اللَّهِ',
      text: 'Kim affeder ve arayı düzeltirse onun mükâfatı Allah’a aittir.',
      source: 'Şura Suresi, 40',
    },
  },
  {
    left: 2,
    title: 'Paylaşmak',
    heart: {
      key: 'paylas',
      title: 'Kimin sofrasına ortak olacağını seç',
      text: 'Yalnız yaşayan bir komşu, uzaktaki bir öğrenci, bir aile. Zekât ve fitre için de şimdiden plan yap.',
    },
    body: {
      key: 'uyku',
      title: 'Uykunu biraz öne çek',
      text: 'Her gün biraz daha erken yat. Bir iki sabah da sahur vaktinde kalkmayı dene.',
    },
    verse: {
      arabic: 'وَيُطْعِمُونَ الطَّعَامَ عَلَىٰ حُبِّهِ مِسْكِينًا وَيَتِيمًا وَأَسِيرًا',
      text: 'Onlar, kendileri de sevdikleri hâlde yiyeceği yoksula, yetime ve esire yedirirler.',
      source: 'İnsan Suresi, 8',
    },
  },
  {
    left: 1,
    title: 'Karşılama',
    heart: {
      key: 'yer-ac',
      title: 'Bir şeyi bırak, yerine bir şey koy',
      text: 'Akşam telefona giden yarım saat, bu ay sevdiğin birine ya da duana kalabilir.',
    },
    body: {
      key: 'sahur',
      title: 'İlk sahurunu hazırla',
      text: 'Yumurta, yoğurt, tam tahıllı ekmek, mercimek gibi tok tutan yiyecekler al. Sahuru atlamamak gününü kolaylaştırır.',
    },
    verse: {
      arabic: 'يُرِيدُ اللَّهُ بِكُمُ الْيُسْرَ وَلَا يُرِيدُ بِكُمُ الْعُسْرَ',
      text: 'Allah sizin için kolaylık ister, zorluk istemez.',
      source: 'Bakara Suresi, 185',
    },
  },
];

const KEYS = new Set(PREP_WEEKS.flatMap((w) => [w.heart.key, w.body.key]));
export const isPrepStep = (key: string): boolean => KEYS.has(key);

/** İçinde bulunulan hazırlık haftası; Ramazan başladıysa null. Altı haftadan önce ilk hafta. */
export function prepWeekOn(ramadan: Ramadan, today: string): PrepWeek | null {
  if (ramadan.stage !== 'before') return null;
  const left = Math.ceil(daysBetween(today, ramadan.start) / 7);
  return PREP_WEEKS.find((w) => w.left === Math.min(left, 6)) ?? null;
}

/** Haftanın ilk günü mü? Haftalık hatırlatma o akşam gider. */
export function isPrepWeekStart(ramadan: Ramadan, today: string): boolean {
  const days = daysBetween(today, ramadan.start);
  return ramadan.stage === 'before' && days <= 42 && days % 7 === 0;
}
