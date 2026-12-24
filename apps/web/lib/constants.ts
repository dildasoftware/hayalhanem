import type { DreamCategory } from '@hayalhanem/shared';

/** Application display name */
export const APP_NAME = 'HayalHanem';

/** Application tagline */
export const APP_TAGLINE = 'Hayallerini Gökyüzüne Bırak';

/** Application description */
export const APP_DESCRIPTION =
  'İslami içerikli hayal zaman kapsülü. Hayallerini yaz, mühürle, zamanı gelince hatırla.';

/** Navigation items for the main header */
export const NAV_ITEMS = [
  { label: 'Ana Sayfa', href: '/' },
  { label: 'Hayal Yaz', href: '/hayal-yaz' },
  { label: 'Panelim', href: '/dashboard' },
] as const;

/** Navigation items for authenticated users */
export const AUTH_NAV_ITEMS = [
  { label: 'Panelim', href: '/dashboard' },
  { label: 'Hayal Yaz', href: '/hayal-yaz' },
] as const;

/** Footer link groups */
export const FOOTER_LINKS = {
  urun: {
    title: 'Ürün',
    links: [
      { label: 'Özellikler', href: '/#ozellikler' },
      { label: 'Fiyatlandırma', href: '/#fiyatlandirma' },
      { label: 'Nasıl Çalışır', href: '/#nasil-calisir' },
    ],
  },
  destek: {
    title: 'Destek',
    links: [
      { label: 'Yardım Merkezi', href: '/yardim' },
      { label: 'İletişim', href: '/iletisim' },
      { label: 'SSS', href: '/sss' },
    ],
  },
  yasal: {
    title: 'Yasal',
    links: [
      { label: 'Gizlilik Politikası', href: '/gizlilik' },
      { label: 'Kullanım Şartları', href: '/kullanim-sartlari' },
      { label: 'KVKK', href: '/kvkk' },
    ],
  },
} as const;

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

/** Category color mappings */
export const CATEGORY_COLORS: Record<DreamCategory, string> = {
  kariyer: 'from-blue-500 to-indigo-600',
  aile: 'from-pink-500 to-rose-600',
  saglik: 'from-green-500 to-emerald-600',
  maddi: 'from-yellow-500 to-amber-600',
  manevi: 'from-purple-500 to-violet-600',
  egitim: 'from-cyan-500 to-teal-600',
  diger: 'from-accent to-accent-700',
};

/** Reminder interval options in months */
export const REMINDER_INTERVALS = [
  { value: 1, label: '1 Ay' },
  { value: 3, label: '3 Ay' },
  { value: 6, label: '6 Ay' },
  { value: 12, label: '12 Ay' },
] as const;

/** Plan feature comparison for pricing cards */
export const PLAN_FEATURES = {
  free: {
    name: 'Tohum',
    icon: '🌱',
    price: 0,
    color: 'from-green-600 to-emerald-700',
    features: [
      { text: '3 hayale kadar', included: true },
      { text: '1 aylık hatırlatma', included: true },
      { text: 'Günlük ilham', included: true },
      { text: 'Haftalık e-posta', included: false },
      { text: 'Paylaşım kartı', included: false },
      { text: 'AI analiz', included: false },
      { text: 'Aile paylaşımı', included: false },
    ],
  },
  flower: {
    name: 'Çiçek',
    icon: '🌸',
    price: 79,
    color: 'from-accent to-accent-700',
    popular: true,
    features: [
      { text: 'Sınırsız hayal', included: true },
      { text: '1/3/6/12 ay hatırlatma', included: true },
      { text: 'Günlük ilham', included: true },
      { text: 'Haftalık e-posta', included: true },
      { text: 'Paylaşım kartı', included: true },
      { text: 'AI analiz', included: false },
      { text: 'Aile paylaşımı', included: false },
    ],
  },
  oak: {
    name: 'Meşe',
    icon: '🌳',
    price: 149,
    color: 'from-primary-600 to-primary-800',
    features: [
      { text: 'Sınırsız hayal', included: true },
      { text: '1/3/6/12 ay hatırlatma', included: true },
      { text: 'Günlük ilham', included: true },
      { text: 'Haftalık e-posta', included: true },
      { text: 'Paylaşım kartı', included: true },
      { text: 'AI analiz', included: true },
      { text: '3 kişiye aile paylaşımı', included: true },
    ],
  },
} as const;

/** Landing page feature cards content */
export const LANDING_FEATURES = [
  {
    icon: '✍️',
    title: 'Hayal Yaz',
    description: 'Hayallerini detaylı bir şekilde yaz, kategorize et ve mühürle.',
  },
  {
    icon: '⏰',
    title: 'Hatırlatma',
    description: '1, 3, 6 veya 12 ay sonra hayallerin sana geri dönsün.',
  },
  {
    icon: '🕌',
    title: 'İslami İlham',
    description: 'Her gün yeni bir ayet veya hadis ile ilham al.',
  },
  {
    icon: '📊',
    title: 'Takip',
    description: 'Hayallerinin gerçekleşme oranını takip et, istatistiklerini gör.',
  },
  {
    icon: '🔗',
    title: 'Paylaşım',
    description: 'Gerçekleşen hayallerini güzel kartlarla sevdiklerinle paylaş.',
  },
  {
    icon: '🔒',
    title: 'Mahremiyet',
    description: 'Hayallerin sadece sana ait. Tam gizlilik ve güvenlik.',
  },
] as const;

/** How-it-works steps */
export const HOW_IT_WORKS_STEPS = [
  { step: 1, icon: '✍️', title: 'Yaz', description: 'Hayalini detaylıca yaz' },
  { step: 2, icon: '🔏', title: 'Mühürle', description: 'Zamanı belirle ve mühürle' },
  { step: 3, icon: '⏳', title: 'Bekle', description: 'Hayalin güvenle saklanır' },
  { step: 4, icon: '💫', title: 'Hatırla', description: 'Zamanı gelince sana ulaşır' },
] as const;

/** Sample inspirations for the landing page slider */
export const SAMPLE_INSPIRATIONS = [
  {
    arabic: 'وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ',
    text: 'Olur ki, bir şey sizin için hayırlı iken, siz onu hoş görmezsiniz.',
    source: 'Bakara Suresi, 216',
    type: 'quran' as const,
  },
  {
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    text: 'Şüphesiz her güçlükle birlikte bir kolaylık vardır.',
    source: 'İnşirah Suresi, 6',
    type: 'quran' as const,
  },
  {
    arabic: 'ادْعُونِي أَسْتَجِبْ لَكُمْ',
    text: 'Bana dua edin, size karşılık vereyim.',
    source: 'Mümin Suresi, 60',
    type: 'quran' as const,
  },
  {
    arabic: 'مَنْ لَزِمَ الاسْتِغْفَارَ جَعَلَ اللَّهُ لَهُ مِنْ كُلِّ ضِيقٍ مَخْرَجًا',
    text: 'Kim istiğfara devam ederse, Allah ona her darlıktan bir çıkış yolu yaratır.',
    source: 'Ebu Davud',
    type: 'hadith' as const,
  },
  {
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    text: 'Kim Allah\'a tevekkül ederse, O ona yeter.',
    source: 'Talak Suresi, 3',
    type: 'quran' as const,
  },
] as const;
