/**
 * "Bugün nasılsın?": kişinin hâline göre bir ayet, hadis ya da dua ve bir yazma sorusu.
 *
 * Sözler `seed.sql` içindeki denetlenmiş (`verified`) kayıtlarla birebir aynıdır, bir test bunu
 * korur. Üzgün, kaygılı ya da kızgın birine imtihan, ceza ve "affetmelisin" sözü EKLENMEZ.
 * Seçilen hâl hiçbir yere kaydedilmez; sağlık verisi sayılabilir (KVKK).
 */
export interface Passage {
  text: string;
  arabic: string | null;
  source: string;
}

const PASSAGES = {
  insirah: {
    text: 'Her zorlukla beraber bir kolaylık vardır. Şüphesiz her zorlukla beraber bir kolaylık vardır.',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    source: 'İnşirah Suresi, 5-6',
  },
  yuk: {
    text: 'Allah hiçbir nefse gücünün üstünde yük yüklemez.',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    source: 'Bakara Suresi, 286',
  },
  genislik: {
    text: 'Rabbim! Gönlüme genişlik ver. İşimi kolaylaştır.',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    source: 'Taha Suresi, 25-26',
  },
  huzur: {
    text: "Kalpler ancak Allah'ı anmakla huzur bulur.",
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    source: "Ra'd Suresi, 28",
  },
  yeter: {
    text: "Kim Allah'a tevekkül ederse Allah ona yeter.",
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    source: 'Talak Suresi, 3',
  },
  yunus: {
    text: 'Kim bir sıkıntıya düşer de "Lâ ilâhe illâ ente sübhâneke innî küntü mine\'z-zâlimîn" derse, Allah onun sıkıntısını giderir.',
    arabic: 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    source: 'Enbiya Suresi, 87; Tirmizi, Deavat 82',
  },
  yakin: {
    text: 'Kullarım sana beni sorduğunda, şüphesiz ben çok yakınım. Bana dua ettiğinde dua edenin duasına karşılık veririm.',
    arabic:
      'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
    source: 'Bakara Suresi, 186',
  },
  rahmet: {
    text: 'Rahmetim her şeyi kuşatmıştır.',
    arabic: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ',
    source: "A'raf Suresi, 156",
  },
  kehf: {
    text: 'Rabbimiz! Bize katından bir rahmet ver ve bize işimizden bir kurtuluş yolu hazırla.',
    arabic:
      'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    source: 'Kehf Suresi, 10',
  },
  zekeriya: {
    text: 'Rabbim! Beni yalnız bırakma, Sen varislerin en hayırlısısın.',
    arabic: 'رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ',
    source: 'Enbiya Suresi, 89',
  },
  beraber: {
    text: 'Allah sabredenlerle beraberdir.',
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    source: 'Bakara Suresi, 153',
  },
  sabir: {
    text: 'Kim sabrederse Allah onu sabırlı kılar. Hiç kimseye sabırdan daha hayırlı ve geniş bir nimet verilmemiştir.',
    arabic:
      'وَمَنْ يَتَصَبَّرْ يُصَبِّرْهُ اللَّهُ وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ',
    source: 'Buhari, Zekat 50; Müslim, Zekat 124',
  },
  istisare: {
    text: "İşlerinde onlarla istişare et. Bir kere karar verdiğinde de artık Allah'a tevekkül et. Şüphesiz Allah tevekkül edenleri sever.",
    arabic:
      'وَشَاوِرْهُمْ فِي الْأَمْرِ ۖ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ',
    source: 'Âl-i İmrân Suresi, 159',
  },
  hayir: {
    text: 'Olur ki hoşunuza gitmeyen bir şey sizin için hayırlıdır. Yine olur ki sevdiğiniz bir şey sizin için şerlidir. Allah bilir, siz bilmezsiniz.',
    arabic:
      'وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ ۖ وَعَسَىٰ أَن تُحِبُّوا شَيْئًا وَهُوَ شَرٌّ لَّكُمْ ۗ وَاللَّهُ يَعْلَمُ وَأَنتُمْ لَا تَعْلَمُونَ',
    source: 'Bakara Suresi, 216',
  },
  sukur: {
    text: 'Eğer şükrederseniz elbette size nimetimi artırırım.',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    source: 'İbrahim Suresi, 7',
  },
  nimet: {
    text: "Eğer Allah'ın nimetlerini saymaya kalkışsanız, onları sayamazsınız.",
    arabic: 'وَإِن تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا',
    source: 'Nahl Suresi, 18',
  },
  iyilik: {
    text: 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver. Bizi ateş azabından koru.',
    arabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    source: 'Bakara Suresi, 201',
  },
  cevap: {
    text: 'Rabbiniz şöyle buyurdu: Bana dua edin, kabul edeyim.',
    arabic: 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
    source: "Mü'min (Gafir) Suresi, 60",
  },
  devamli: {
    text: "Allah'a en sevimli amel, az da olsa devamlı olanıdır.",
    arabic: 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
    source: 'Buhari, Rikak 18; Müslim, Münafikin 78',
  },
  zenginlik: {
    text: "Allah'ım! Senden hidayet, takva, iffet ve gönül zenginliği istiyorum.",
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
    source: 'Müslim, Zikir 72',
  },
} satisfies Record<string, Passage>;

export type MoodKey =
  | 'yorgun'
  | 'kaygili'
  | 'uzgun'
  | 'ozlem'
  | 'kizgin'
  | 'kararsiz'
  | 'sukur'
  | 'umutlu';

export interface Mood {
  key: MoodKey;
  label: string;
  /** Seçince gölün göğü bu saate döner */
  sky: 'gece' | 'seher' | 'gunduz' | 'aksam';
  /** Seçince ilk okunan cümle */
  opening: string;
  passages: Passage[];
  question: string;
  /** Yazdıktan sonra önerilen adım */
  next: { href: string; label: string };
}

const p = PASSAGES;
const BREATHE = { href: '/nefes', label: 'Göl kenarında iki dakika nefes al' };

export const MOODS: Mood[] = [
  {
    key: 'yorgun',
    sky: 'aksam',
    label: 'Yorgunum',
    opening: 'Bugün her şeyi bitirmek zorunda değilsin.',
    passages: [p.insirah, p.genislik, p.yuk],
    question: 'Bugün seni en çok ne yordu? Hangisini yarına bırakabilirsin?',
    next: BREATHE,
  },
  {
    key: 'kaygili',
    sky: 'gece',
    label: 'Kaygılıyım',
    opening: 'Önce bir nefes al. Sonra tek tek bakarız.',
    passages: [p.huzur, p.yeter, p.yunus],
    question: 'Aklını en çok ne meşgul ediyor? Bunun hangi kısmı senin elinde?',
    next: BREATHE,
  },
  {
    key: 'uzgun',
    sky: 'gece',
    label: 'Üzgünüm',
    opening: 'Üzülmek ayıp değil. Acele etme.',
    passages: [p.yakin, p.rahmet, p.kehf],
    question: 'Seni dinleyen bir dostun olsa ona ne anlatırdın?',
    next: BREATHE,
  },
  {
    key: 'ozlem',
    sky: 'aksam',
    label: 'Özlüyorum',
    opening: 'Özlediğin kadar sevmişsin.',
    passages: [p.zekeriya, p.yakin, p.huzur],
    question: 'Kimi ya da neyi özlüyorsun? Şimdi yanında olsa ne söylerdin?',
    next: { href: '/mektup', label: 'Ona mühürlü bir mektup yaz' },
  },
  {
    key: 'kizgin',
    sky: 'aksam',
    label: 'Kızgınım',
    opening: 'Kızgınlığını burada kimseyi kırmadan yazabilirsin.',
    passages: [p.beraber, p.genislik, p.sabir],
    question: 'Seni ne incitti? Göndermeyeceğin bir mektup gibi yaz.',
    next: BREATHE,
  },
  {
    key: 'kararsiz',
    sky: 'seher',
    label: 'Kararsızım',
    opening: 'Hemen karar vermen gerekmiyor.',
    passages: [p.istisare, p.hayir, p.kehf],
    question: 'Hangi iki yol arasındasın? Bunu kime danışabilirsin?',
    next: { href: '/hayal-yaz', label: 'Bir ay sonraki sana sor' },
  },
  {
    key: 'sukur',
    sky: 'gunduz',
    label: 'Şükür doluyum',
    opening: 'Ne güzel. Bu günü sakla.',
    passages: [p.sukur, p.nimet, p.iyilik],
    question: 'Bugün sana iyi gelen üç şey neydi?',
    next: { href: '/mektup', label: 'Birine teşekkür mektubu yaz' },
  },
  {
    key: 'umutlu',
    sky: 'seher',
    label: 'Umutluyum',
    opening: 'Bu hissi gelecekteki sana da bırakalım.',
    passages: [p.cevap, p.devamli, p.zenginlik],
    question: 'Neyin olmasını umuyorsun? Yarın atacağın küçük adım ne?',
    next: { href: '/hayal-yaz', label: 'Bunu bir hayal olarak mühürle' },
  },
];
