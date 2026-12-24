-- ============================================================================
-- HayalHanem — Seed Data: Islamic Inspirational Content
-- 100+ entries across 8 categories
-- All text in Turkish, Arabic originals included where applicable
-- ============================================================================

-- ============================================================================
-- CATEGORY: hayirli_serli (15 entries)
-- Theme: What seems bad may actually be good for you
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Olur ki hoşunuza gitmeyen bir şey sizin için hayırlıdır. Yine olur ki sevdiğiniz bir şey sizin için şerlidir. Allah bilir, siz bilmezsiniz.',
 'وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ ۖ وَعَسَىٰ أَن تُحِبُّوا شَيْئًا وَهُوَ شَرٌّ لَّكُمْ ۗ وَاللَّهُ يَعْلَمُ وَأَنتُمْ لَا تَعْلَمُونَ',
 'Bakara Suresi, 216',
 'quran',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Müminin durumu ne hoştur! Her hâli kendisi için hayırlıdır. Bu durum yalnızca mümine mahsustur. Başına güzel bir iş gelse şükreder, bu onun için hayır olur. Başına bir sıkıntı gelse sabreder, bu da onun için hayır olur.',
 'عَجَبًا لأَمْرِ الْمُؤْمِنِ إِنَّ أَمْرَهُ كُلَّهُ خَيْرٌ وَلَيْسَ ذَاكَ لأَحَدٍ إِلاَّ لِلْمُؤْمِنِ إِنْ أَصَابَتْهُ سَرَّاءُ شَكَرَ فَكَانَ خَيْرًا لَهُ وَإِنْ أَصَابَتْهُ ضَرَّاءُ صَبَرَ فَكَانَ خَيْرًا لَهُ',
 'Müslim, Zühd 64',
 'hadith',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Her zorlukla beraber bir kolaylık vardır. Şüphesiz her zorlukla beraber bir kolaylık vardır.',
 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا إِنَّ مَعَ الْعُسْرِ يُسْرًا',
 'İnşirah Suresi, 5-6',
 'quran',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Yarabbî! Gözümün görmediğini gönlüm bilir mi? Benim için neyin hayırlı olduğunu yalnız Sen bilirsin.',
 NULL,
 'Hz. Mevlana',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Belki de kaybettiğin şey, seni kazanacağın şeye yönlendiren bir işaretti. Allah''ın planı senin planından her zaman daha hayırlıdır.',
 NULL,
 'İbn Kayyım el-Cevziyye',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah bir kulunu sevdiğinde onu imtihan eder. Kim razı olursa Allah''ın rızasını kazanır; kim öfkelenirse Allah''ın gazabına uğrar.',
 'إِنَّ اللَّهَ إِذَا أَحَبَّ قَوْمًا ابْتَلَاهُمْ فَمَنْ رَضِيَ فَلَهُ الرِّضَا وَمَنْ سَخِطَ فَلَهُ السُّخْطُ',
 'Tirmizi, Zühd 57',
 'hadith',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Mümin, iki güzellik arasındadır: Geçmişte başına gelip üzerine sabrettiği bir bela ile gelecekte kendisine vaad edilen bir mükafat.',
 NULL,
 'Hz. Ömer (r.a.)',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Bir kapı kapandığında Allah daha hayırlı bir kapı açar. Fakat biz çoğu zaman kapanan kapıya o kadar çok bakarız ki, açılan kapıyı göremeyiz.',
 NULL,
 'İbn Kayyım el-Cevziyye',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Müminin başına gelen hiçbir yorgunluk, hastalık, üzüntü, keder, sıkıntı ve gamdan, hatta ayağına batan dikenden bile Allah mutlaka onun günahlarını bağışlar.',
 'مَا يُصِيبُ الْمُسْلِمَ مِنْ نَصَبٍ وَلاَ وَصَبٍ وَلاَ هَمٍّ وَلاَ حَزَنٍ وَلاَ أَذًى وَلاَ غَمٍّ حَتَّى الشَّوْكَةِ يُشَاكُهَا إِلاَّ كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ',
 'Buhari, Marda 1; Müslim, Birr 49',
 'hadith',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 '“İnsanların en çok belaya uğrayanı kimdir?” sorusuna Peygamberimiz (s.a.v.) şöyle cevap verdi: “Peygamberler, sonra derecelerine göre salih kullar.”',
 'أَىُّ النَّاسِ أَشَدُّ بَلاَءً قَالَ الأَنْبِيَاءُ ثُمَّ الأَمْثَلُ فَالأَمْثَلُ',
 'Tirmizi, Zühd 56',
 'hadith',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sen bir şeyi istersin, Allah başka bir şeyi ister. Sonunda Allah''ın istediği senin istediğinden daha hayırlı çıkar. O hâlde tevekkül et.',
 NULL,
 'İmam Gazali',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim Allah''a tevekkül ederse Allah ona yeter. Şüphesiz Allah emrini yerine getirendir. Allah her şey için bir ölçü koymuştur.',
 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ ۚ قَدْ جَعَلَ اللَّهُ لِكُلِّ شَيْءٍ قَدْرًا',
 'Talak Suresi, 3',
 'quran',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Eğer bir şey sana isabet ederse "keşke şöyle yapsaydım" deme. "Allah''ın takdiri budur, O dilediğini yapar" de. Çünkü "keşke" sözü şeytanın amelini açar.',
 'وَإِنْ أَصَابَكَ شَيْءٌ فَلاَ تَقُلْ لَوْ أَنِّي فَعَلْتُ كَانَ كَذَا وَكَذَا‏.‏ وَلَكِنْ قُلْ قَدَرُ اللَّهِ وَمَا شَاءَ فَعَلَ فَإِنَّ لَوْ تَفْتَحُ عَمَلَ الشَّيْطَانِ',
 'Müslim, Kader 34',
 'hadith',
 'hayirli_serli',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabredin, çünkü sabır güzeldir. Belki de hoşlanmadığınız o şeyde sizin için çok büyük hayırlar gizlidir.',
 NULL,
 'İbn Kayyım el-Cevziyye, Medâricü''s-Sâlikîn',
 'scholar',
 'hayirli_serli',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Yoksa siz, sizden önce gelip geçenlerin başına gelenler sizin de başınıza gelmeden cennete gireceğinizi mi sandınız?',
 'أَمْ حَسِبْتُمْ أَن تَدْخُلُوا الْجَنَّةَ وَلَمَّا يَأْتِكُم مَّثَلُ الَّذِينَ خَلَوْا مِن قَبْلِكُم',
 'Bakara Suresi, 214',
 'quran',
 'hayirli_serli',
 true);

-- ============================================================================
-- CATEGORY: tevekkul (13 entries)
-- Theme: Trust in Allah, planning + surrendering
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Bir topluluk kendi durumunu değiştirmedikçe Allah onların durumunu değiştirmez.',
 'إِنَّ اللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا مَا بِأَنفُسِهِمْ',
 'Ra''d Suresi, 11',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Deveni bağla, sonra Allah''a tevekkül et.',
 'اعْقِلْهَا وَتَوَكَّلْ',
 'Tirmizi, Kıyamet 60',
 'hadith',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Eğer siz Allah''a hakkıyla tevekkül etseydiniz, kuşların rızıklandığı gibi sizler de rızıklandırılırdınız. Kuşlar sabah aç çıkıp akşam tok dönerler.',
 'لَوْ أَنَّكُمْ كُنْتُمْ تَوَكَّلُونَ عَلَى اللَّهِ حَقَّ تَوَكُّلِهِ لَرُزِقْتُمْ كَمَا يُرْزَقُ الطَّيْرُ تَغْدُو خِمَاصًا وَتَرُوحُ بِطَانًا',
 'Tirmizi, Zühd 33; İbn Mace, Zühd 14',
 'hadith',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Tevekkül, tarlayı ekip biçtikten sonra mahsulü Allah''a havale etmektir; tarlayı ekmeden oturup beklemek değildir.',
 NULL,
 'İmam Gazali, İhya-u Ulumiddin',
 'scholar',
 'tevekkul',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Bana dua edin, size karşılık vereyim.',
 'ادْعُونِي أَسْتَجِبْ لَكُمْ',
 'Mü''min (Gafir) Suresi, 60',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim Allah''a tevekkül ederse Allah ona yeter.',
 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
 'Talak Suresi, 3',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hiçbir canlı yoktur ki rızkı Allah''a ait olmasın. Allah onun durduğu yeri de, emanet bırakıldığı yeri de bilir.',
 'وَمَا مِن دَابَّةٍ فِي الْأَرْضِ إِلَّا عَلَى اللَّهِ رِزْقُهَا وَيَعْلَمُ مُسْتَقَرَّهَا وَمُسْتَوْدَعَهَا',
 'Hud Suresi, 6',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Tevekkül eden kalp huzur bulur; çünkü o, her işin ardında ilahi bir hikmet olduğunu bilir.',
 NULL,
 'Said Nursi, Risale-i Nur',
 'scholar',
 'tevekkul',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kalpler ancak Allah''ı anmakla huzur bulur.',
 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
 'Ra''d Suresi, 28',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sen elinden geleni yap, gerisini Allah''a bırak. İşte gerçek tevekkül budur.',
 NULL,
 'Hz. Ali (r.a.)',
 'scholar',
 'tevekkul',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İşlerinde onlarla istişare et. Bir kere karar verdiğinde de artık Allah''a tevekkül et. Şüphesiz Allah tevekkül edenleri sever.',
 'وَشَاوِرْهُمْ فِي الْأَمْرِ ۖ فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ',
 'Âl-i İmrân Suresi, 159',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Benim velim, Kitab''ı indiren Allah''tır. O, salihlerin velisidir.',
 'إِنَّ وَلِيِّيَ اللَّهُ الَّذِي نَزَّلَ الْكِتَابَ ۖ وَهُوَ يَتَوَلَّى الصَّالِحِينَ',
 'A''raf Suresi, 196',
 'quran',
 'tevekkul',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''a güven. Senin için en güzel planı yapan O''dur. Sen bugününü güzelleştir, yarınını O''na bırak.',
 NULL,
 'İbn Kayyım el-Cevziyye',
 'scholar',
 'tevekkul',
 false);

-- ============================================================================
-- CATEGORY: umut (15 entries)
-- Theme: Hope and optimism
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'De ki: Ey kendi nefisleri aleyhine haddi aşan kullarım! Allah''ın rahmetinden ümit kesmeyin. Çünkü Allah bütün günahları bağışlar. Şüphesiz O, çok bağışlayan, çok merhamet edendir.',
 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ ۚ إِنَّ اللَّهَ يَغْفِرُ الذُّنُوبَ جَمِيعًا ۚ إِنَّهُ هُوَ الْغَفُورُ الرَّحِيمُ',
 'Zümer Suresi, 53',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Şüphesiz zorlukla beraber kolaylık vardır.',
 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
 'İnşirah Suresi, 5',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah hiçbir nefse gücünün üstünde yük yüklemez.',
 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
 'Bakara Suresi, 286',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbiniz şöyle buyurdu: Bana dua edin, kabul edeyim.',
 'وَقَالَ رَبُّكُمُ ادْعُونِي أَسْتَجِبْ لَكُمْ',
 'Mü''min (Gafir) Suresi, 60',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''ın rahmetinden ümidinizi kesmeyin. Çünkü kâfirler topluluğundan başkası Allah''ın rahmetinden ümidini kesmez.',
 'وَلَا تَيْأَسُوا مِن رَّوْحِ اللَّهِ ۖ إِنَّهُ لَا يَيْأَسُ مِن رَّوْحِ اللَّهِ إِلَّا الْقَوْمُ الْكَافِرُونَ',
 'Yusuf Suresi, 87',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Yüce Allah buyuruyor: Ben kulumun benim hakkımdaki zannı üzereyim.',
 'أَنَا عِنْدَ ظَنِّ عَبْدِي بِي',
 'Buhari, Tevhid 15; Müslim, Zikir 2',
 'hadith',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hiçbiriniz ancak Allah hakkında hüsnüzan ederek ölsün.',
 'لاَ يَمُوتَنَّ أَحَدُكُمْ إِلاَّ وَهُوَ يُحْسِنُ الظَّنَّ بِاللَّهِ عَزَّ وَجَلَّ',
 'Müslim, Cennet 82',
 'hadith',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Ümit, Allah''ın en geniş rahmetindendir. Bir gece ne kadar uzun olursa olsun, sonunda mutlaka şafak söker.',
 NULL,
 'Hz. Mevlana',
 'scholar',
 'umut',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rahmetim her şeyi kuşatmıştır.',
 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ',
 'A''raf Suresi, 156',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Belki de ağladığın şey yüzünden bir gün güleceksin. Allah en güzel şekilde planlayandır.',
 NULL,
 'İmam Şafii',
 'scholar',
 'umut',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Darda kalan kimse dua ettiğinde ona icabet eden, sıkıntısını gideren ve sizi yeryüzünün halifeleri kılan kimdir?',
 'أَمَّن يُجِيبُ الْمُضْطَرَّ إِذَا دَعَاهُ وَيَكْشِفُ السُّوءَ وَيَجْعَلُكُمْ خُلَفَاءَ الْأَرْضِ',
 'Neml Suresi, 62',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Her karanlık gecenin ardından aydınlık bir sabah gelir. Sabret ve umudunu kaybetme.',
 NULL,
 'Hz. Ali (r.a.)',
 'scholar',
 'umut',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''tan ümit kesmeyin. Çünkü Allah''tan ancak inkarcılar ümit keser.',
 NULL,
 'Said Nursi, Lem''alar',
 'scholar',
 'umut',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbim! Beni yalnız bırakma, Sen varislerin en hayırlısısın.',
 'رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ',
 'Enbiya Suresi, 89',
 'quran',
 'umut',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Dünya hayatı ancak bir oyun ve eğlencedir. Ahiret yurdu ise, takva sahipleri için elbette daha hayırlıdır.',
 'وَمَا الْحَيَاةُ الدُّنْيَا إِلَّا لَعِبٌ وَلَهْوٌ ۖ وَلَلدَّارُ الْآخِرَةُ خَيْرٌ لِّلَّذِينَ يَتَّقُونَ',
 'En''am Suresi, 32',
 'quran',
 'umut',
 true);

-- ============================================================================
-- CATEGORY: dua (13 entries)
-- Theme: Power of supplication
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Dua ibadetin ta kendisidir.',
 'الدُّعَاءُ هُوَ الْعِبَادَةُ',
 'Tirmizi, Tefsir 2',
 'hadith',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kullarım sana beni sorduğunda, şüphesiz ben çok yakınım. Bana dua ettiğinde dua edenin duasına karşılık veririm.',
 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ',
 'Bakara Suresi, 186',
 'quran',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hiçbir Müslüman yoktur ki, günahı veya akraba ile ilişkisini kesmeyi içermeyen bir dua ile Allah''a yalvarsın da, Allah ona üç şeyden birini vermesin: Ya duasını kabul eder, ya ahiretine saklar, ya da bir kötülüğü ondan uzaklaştırır.',
 'مَا مِنْ مُسْلِمٍ يَدْعُو بِدَعْوَةٍ لَيْسَ فِيهَا إِثْمٌ وَلاَ قَطِيعَةُ رَحِمٍ إِلاَّ أَعْطَاهُ اللَّهُ بِهَا إِحْدَى ثَلاَثٍ إِمَّا أَنْ تُعَجَّلَ لَهُ دَعْوَتُهُ وَإِمَّا أَنْ يَدَّخِرَهَا لَهُ فِي الآخِرَةِ وَإِمَّا أَنْ يَصْرِفَ عَنْهُ مِنَ السُّوءِ مِثْلَهَا',
 'Ahmed bin Hanbel, Müsned 3/18',
 'hadith',
 'dua',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kaderi değiştiren yalnızca duadır ve ömrü artıran yalnızca iyiliktir.',
 'لَا يَرُدُّ الْقَضَاءَ إِلَّا الدُّعَاءُ وَلَا يَزِيدُ فِي الْعُمُرِ إِلَّا الْبِرُّ',
 'Tirmizi, Kader 6',
 'hadith',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''ım! Senden hidayet, takva, iffet ve gönül zenginliği istiyorum.',
 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى',
 'Müslim, Zikir 72',
 'dua',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''ım! Acizlikten, tembellikten, korkaklıktan, cimrilikten, ihtiyarlığın bunaklığından ve kabir azabından sana sığınırım.',
 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ وَالْجُبْنِ وَالْبُخْلِ وَالْهَرَمِ وَعَذَابِ الْقَبْرِ',
 'Müslim, Zikir 73',
 'dua',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver. Bizi ateş azabından koru.',
 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
 'Bakara Suresi, 201',
 'quran',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbimiz! Bize sabır ver, ayaklarımızı sabit kıl ve kafirler topluluğuna karşı bize yardım et.',
 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَثَبِّتْ أَقْدَامَنَا وَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
 'Bakara Suresi, 250',
 'quran',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim bir sıkıntıya düşer de "Lâ ilâhe illâ ente sübhâneke innî küntü mine''z-zâlimîn" derse, Allah onun sıkıntısını giderir.',
 'لَّا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
 'Enbiya Suresi, 87; Tirmizi, Deavat 82',
 'dua',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Dua, müminin silahı, dinin direği ve yerin-göğün nurudur.',
 'الدُّعَاءُ سِلاَحُ الْمُؤْمِنِ وَعِمَادُ الدِّينِ وَنُورُ السَّمَوَاتِ وَالأَرْضِ',
 'Hakim, Müstedrek 1/492',
 'hadith',
 'dua',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''ım! İşlerimin sonucunu hayırlı eyle. Dünyanın da ahiretin de kötülüklerinden beni koru.',
 'اللَّهُمَّ أَحْسِنْ عَاقِبَتَنَا فِي الْأُمُورِ كُلِّهَا وَأَجِرْنَا مِنْ خِزْيِ الدُّنْيَا وَعَذَابِ الْآخِرَةِ',
 'Ahmed bin Hanbel, Müsned 4/181',
 'dua',
 'dua',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbimiz! Bize katından bir rahmet ver ve bize işimizden bir kurtuluş yolu hazırla.',
 'رَبَّنَا آتِنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
 'Kehf Suresi, 10',
 'quran',
 'dua',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbim! Gönlüme genişlik ver. İşimi kolaylaştır.',
 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
 'Taha Suresi, 25-26',
 'quran',
 'dua',
 true);

-- ============================================================================
-- CATEGORY: sabir (13 entries)
-- Theme: Patience in trials, rewards of patience
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Ey iman edenler! Sabredin, sabırda yarışın, hazırlıklı ve uyanık olun ve Allah''tan korkun ki kurtuluşa eresiniz.',
 'يَا أَيُّهَا الَّذِينَ آمَنُوا اصْبِرُوا وَصَابِرُوا وَرَابِطُوا وَاتَّقُوا اللَّهَ لَعَلَّكُمْ تُفْلِحُونَ',
 'Âl-i İmrân Suresi, 200',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabredenlere mükafatları hesapsız olarak verilecektir.',
 'إِنَّمَا يُوَفَّى الصَّابِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍ',
 'Zümer Suresi, 10',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabır, musibetin ilk anındadır.',
 'إِنَّمَا الصَّبْرُ عِنْدَ الصَّدْمَةِ الأُولَى',
 'Buhari, Cenaiz 32; Müslim, Cenaiz 14',
 'hadith',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim sabreder ve affederse, şüphesiz bu azim gerektiren işlerdendir.',
 'وَلَمَن صَبَرَ وَغَفَرَ إِنَّ ذَٰلِكَ لَمِنْ عَزْمِ الْأُمُورِ',
 'Şura Suresi, 43',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim sabrederse Allah onu sabırlı kılar. Hiç kimseye sabırdan daha hayırlı ve geniş bir nimet verilmemiştir.',
 'وَمَنْ يَتَصَبَّرْ يُصَبِّرْهُ اللَّهُ وَمَا أُعْطِيَ أَحَدٌ عَطَاءً خَيْرًا وَأَوْسَعَ مِنَ الصَّبْرِ',
 'Buhari, Zekat 50; Müslim, Zekat 124',
 'hadith',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Andolsun ki sizi biraz korku, açlık, mallardan, canlardan ve ürünlerden eksiltme ile imtihan edeceğiz. Sabredenleri müjdele.',
 'وَلَنَبْلُوَنَّكُم بِشَيْءٍ مِّنَ الْخَوْفِ وَالْجُوعِ وَنَقْصٍ مِّنَ الْأَمْوَالِ وَالْأَنفُسِ وَالثَّمَرَاتِ ۗ وَبَشِّرِ الصَّابِرِينَ',
 'Bakara Suresi, 155',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Onlar ki başlarına bir musibet geldiğinde "Biz Allah''a aidiz ve O''na döneceğiz" derler.',
 'الَّذِينَ إِذَا أَصَابَتْهُم مُّصِيبَةٌ قَالُوا إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
 'Bakara Suresi, 156',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabır acıdır ama meyvesi tatlıdır.',
 NULL,
 'Hz. Ali (r.a.)',
 'scholar',
 'sabir',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabır iki türlüdür: Hoşlanmadığın şeylere sabır ve sevdiğin şeylere sabır. İkincisi daha zordur.',
 NULL,
 'İbn Kayyım el-Cevziyye, Uddetü''s-Sabirîn',
 'scholar',
 'sabir',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah sabredenlerle beraberdir.',
 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
 'Bakara Suresi, 153',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Ne güzel kuldur Eyyüb! Çünkü o çok sabreden, çok Allah''a yönelen bir kuldu.',
 'نِّعْمَ الْعَبْدُ ۖ إِنَّهُ أَوَّابٌ',
 'Sad Suresi, 44',
 'quran',
 'sabir',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sabrın sonu selamettir. Kim sabrederse kurtuluşa erer.',
 NULL,
 'Hz. Mevlana, Mesnevi',
 'scholar',
 'sabir',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Bilin ki Allah''ın yardımı yakındır.',
 'أَلَا إِنَّ نَصْرَ اللَّهِ قَرِيبٌ',
 'Bakara Suresi, 214',
 'quran',
 'sabir',
 true);

-- ============================================================================
-- CATEGORY: niyet (10 entries)
-- Theme: Importance of intention, sincerity
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Ameller niyetlere göredir. Herkesin niyetine göre karşılık vardır.',
 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
 'Buhari, Bed''ül-Vahy 1; Müslim, İmare 155',
 'hadith',
 'niyet',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'De ki: Namazım, ibadetim, hayatım ve ölümüm âlemlerin Rabbi Allah içindir.',
 'قُلْ إِنَّ صَلَاتِي وَنُسُكِي وَمَحْيَايَ وَمَمَاتِي لِلَّهِ رَبِّ الْعَالَمِينَ',
 'En''am Suresi, 162',
 'quran',
 'niyet',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Müminin niyeti amelinden hayırlıdır.',
 'نِيَّةُ الْمُؤْمِنِ خَيْرٌ مِنْ عَمَلِهِ',
 'Taberani, el-Mu''cemü''l-Kebir',
 'hadith',
 'niyet',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah sizin suretlerinize ve mallarınıza bakmaz; fakat kalplerinize ve amellerinize bakar.',
 'إِنَّ اللَّهَ لاَ يَنْظُرُ إِلَى صُوَرِكُمْ وَأَمْوَالِكُمْ وَلَكِنْ يَنْظُرُ إِلَى قُلُوبِكُمْ وَأَعْمَالِكُمْ',
 'Müslim, Birr 34',
 'hadith',
 'niyet',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Halis niyet, küçük ameli büyütür. Riyakar niyet, büyük ameli küçültür.',
 NULL,
 'İmam Gazali, İhya-u Ulumiddin',
 'scholar',
 'niyet',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İhlas, amelin ruhudur. Ruhsuz beden ne ise ihlassız amel de odur.',
 NULL,
 'İbn Kayyım el-Cevziyye',
 'scholar',
 'niyet',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim bir hayır işlemeye niyet eder de yapamazsa ona tam bir sevap yazılır.',
 'مَنْ هَمَّ بِحَسَنَةٍ فَلَمْ يَعْمَلْهَا كَتَبَهَا اللَّهُ لَهُ عِنْدَهُ حَسَنَةً كَامِلَةً',
 'Buhari, Rikak 31; Müslim, İman 207',
 'hadith',
 'niyet',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hayallerine Allah rızasını katarsan, o hayaller dua olur; dua olan hayal ise gerçeğe dönüşür.',
 NULL,
 'Said Nursi',
 'scholar',
 'niyet',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İhlâsla yapılan az amel, riyâ ile yapılan çok amelden hayırlıdır.',
 NULL,
 'Hasan-ı Basri',
 'scholar',
 'niyet',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Halbuki onlar, ancak dini yalnız Allah''a has kılarak, hakka yönelen kimseler olarak O''na kulluk etmekle emrolunmuşlardır.',
 'وَمَا أُمِرُوا إِلَّا لِيَعْبُدُوا اللَّهَ مُخْلِصِينَ لَهُ الدِّينَ حُنَفَاءَ',
 'Beyyine Suresi, 5',
 'quran',
 'niyet',
 true);

-- ============================================================================
-- CATEGORY: sukur (13 entries)
-- Theme: Gratitude, counting blessings
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Eğer şükrederseniz elbette size nimetimi artırırım.',
 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
 'İbrahim Suresi, 7',
 'quran',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İnsanlara teşekkür etmeyen Allah''a şükretmez.',
 'لَا يَشْكُرُ اللَّهَ مَنْ لَا يَشْكُرُ النَّاسَ',
 'Ebu Davud, Edeb 11; Tirmizi, Birr 35',
 'hadith',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Rabbinizin hangi nimetini yalanlayabilirsiniz?',
 'فَبِأَيِّ آلَاءِ رَبِّكُمَا تُكَذِّبَانِ',
 'Rahman Suresi, 13',
 'quran',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Biriniz kendisinden üstün olanı gördüğünde, kendisinden aşağıda olana baksın. Bu, Allah''ın nimetini küçümsememesi için daha uygundur.',
 'إِذَا نَظَرَ أَحَدُكُمْ إِلَى مَنْ فُضِّلَ عَلَيْهِ فِي الْمَالِ وَالْخَلْقِ فَلْيَنْظُرْ إِلَى مَنْ هُوَ أَسْفَلَ مِنْهُ',
 'Buhari, Rikak 30; Müslim, Zühd 8',
 'hadith',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Eğer Allah''ın nimetlerini saymaya kalkışsanız, onları sayamazsınız.',
 'وَإِن تَعُدُّوا نِعْمَةَ اللَّهِ لَا تُحْصُوهَا',
 'Nahl Suresi, 18',
 'quran',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Her sabah ayağa kalktığında vücudu sağlam, kendisi güvende ve günlük rızkı yanında olan kimse, sanki dünya bütün nimetleriyle kendisine verilmiş gibidir.',
 'مَنْ أَصْبَحَ مِنْكُمْ آمِنًا فِي سِرْبِهِ مُعَافًى فِي جَسَدِهِ عِنْدَهُ قُوتُ يَوْمِهِ فَكَأَنَّمَا حِيزَتْ لَهُ الدُّنْيَا',
 'Tirmizi, Zühd 34',
 'hadith',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Şükreden bir kalp, gören bir göz ve zikreden bir dil... Bunlardan daha güzel bir nimet yoktur.',
 NULL,
 'Hz. Ali (r.a.)',
 'scholar',
 'sukur',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hamd, âlemlerin Rabbi Allah''a mahsustur.',
 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
 'Fatiha Suresi, 2',
 'quran',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Nimeti gördüğünde hamd et, belayı gördüğünde sabret, günahını gördüğünde istiğfar et.',
 NULL,
 'İbn Ataullah el-İskenderi, el-Hikemü''l-Ataiyye',
 'scholar',
 'sukur',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Aza şükretmeyen çoğa da şükretmez.',
 NULL,
 'Hz. Muhammed (s.a.v.) - rivayet',
 'hadith',
 'sukur',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Beni anın ki ben de sizi anayım. Bana şükredin, nankörlük etmeyin.',
 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
 'Bakara Suresi, 152',
 'quran',
 'sukur',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Şükrün en güzeli, nimeti nimeti verenin yolunda harcamaktır.',
 NULL,
 'İmam Gazali',
 'scholar',
 'sukur',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Size ulaşan her nimet Allah''tandır. Sonra size bir zarar dokunduğunda yalnız O''na yalvarırsınız.',
 'وَمَا بِكُم مِّن نِّعْمَةٍ فَمِنَ اللَّهِ ۖ ثُمَّ إِذَا مَسَّكُمُ الضُّرُّ فَإِلَيْهِ تَجْأَرُونَ',
 'Nahl Suresi, 53',
 'quran',
 'sukur',
 true);

-- ============================================================================
-- CATEGORY: sebat (13 entries)
-- Theme: Perseverance, consistency in good deeds
-- ============================================================================

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Allah''a en sevimli amel, az da olsa devamlı olanıdır.',
 'أَحَبُّ الأَعْمَالِ إِلَى اللَّهِ أَدْوَمُهَا وَإِنْ قَلَّ',
 'Buhari, Rikak 18; Müslim, Münafikin 78',
 'hadith',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Emrolunduğun gibi dosdoğru ol.',
 'فَاسْتَقِمْ كَمَا أُمِرْتَ',
 'Hud Suresi, 112',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 '“Rabbimiz Allah''tır” deyip sonra dosdoğru yolda sebat edenlere korku yoktur ve onlar üzülmeyeceklerdir.',
 'إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا فَلَا خَوْفٌ عَلَيْهِمْ وَلَا هُمْ يَحْزَنُونَ',
 'Ahkaf Suresi, 13',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İyilik ve takva üzere yardımlaşın; günah ve düşmanlık üzere yardımlaşmayın.',
 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ ۖ وَلَا تَعَاوَنُوا عَلَى الْإِثْمِ وَالْعُدْوَانِ',
 'Maide Suresi, 2',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Damla damla akan su, taşı bile deler. Önemli olan düşmemek değil, her düşüşte kalkabilmektir.',
 NULL,
 'Hz. Mevlana',
 'scholar',
 'sebat',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'İyiliği emret, kötülükten sakındır ve başına gelene sabret. Çünkü bunlar azim gerektiren işlerdendir.',
 'وَأْمُرْ بِالْمَعْرُوفِ وَانْهَ عَنِ الْمُنكَرِ وَاصْبِرْ عَلَىٰ مَا أَصَابَكَ ۖ إِنَّ ذَٰلِكَ مِنْ عَزْمِ الْأُمُورِ',
 'Lokman Suresi, 17',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Bir amele başladığında onu tamamla. Çünkü Allah, işini yarım bırakanı sevmez.',
 NULL,
 'İbn Kayyım el-Cevziyye',
 'scholar',
 'sebat',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hz. Aişe (r.a.) anlatıyor: Rasulullah''ın ameli devamlı idi. Onun yaptığını yapmaya hanginiz güç yetirebilir ki?',
 'كَانَ عَمَلُهُ دِيمَةً',
 'Buhari, Teheccüd 18',
 'hadith',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Hayır işlerinde yarışın.',
 'فَاسْتَبِقُوا الْخَيْرَاتِ',
 'Bakara Suresi, 148',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Yolda yürüyen bir karınca bile hedefe ulaşır. Mesele adım atmaya devam etmektir.',
 NULL,
 'İmam Gazali',
 'scholar',
 'sebat',
 false);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Kim hayırlı bir çığır açarsa, onun ecrini ve kıyamete kadar onunla amel edenlerin ecrini alır.',
 'مَنْ سَنَّ فِي الإِسْلاَمِ سُنَّةً حَسَنَةً فَلَهُ أَجْرُهَا وَأَجْرُ مَنْ عَمِلَ بِهَا بَعْدَهُ',
 'Müslim, İlim 15',
 'hadith',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Doğrusu "Rabbimiz Allah''tır" deyip sonra dosdoğru yolda yürüyenlere melekler iner: "Korkmayın, üzülmeyin, size vaat edilen cennetle sevinin" derler.',
 'إِنَّ الَّذِينَ قَالُوا رَبُّنَا اللَّهُ ثُمَّ اسْتَقَامُوا تَتَنَزَّلُ عَلَيْهِمُ الْمَلَائِكَةُ أَلَّا تَخَافُوا وَلَا تَحْزَنُوا وَأَبْشِرُوا بِالْجَنَّةِ الَّتِي كُنتُمْ تُوعَدُونَ',
 'Fussilet Suresi, 30',
 'quran',
 'sebat',
 true);

INSERT INTO inspirations (id, text, arabic_text, source, source_type, category, verified) VALUES
(gen_random_uuid(),
 'Sebat, büyük işlerin küçük adımlarla başladığını bilmektir. Her gün bir adım at, bir gün dönüp baktığında ne kadar yol aldığını göreceksin.',
 NULL,
 'Hz. Ömer (r.a.)',
 'scholar',
 'sebat',
 false);

-- ============================================================================
-- KAYNAĞI DOĞRULANMAMIŞ SÖZLER KAPALI BAŞLAR
-- Alim sözlerinin çoğunda eser/sayfa yok ve bir kısmı modern sözlere benziyor.
-- Yanlış atıf yapmamak için, kaynağı kontrol edilen sözler tek tek açılmalıdır:
--   UPDATE inspirations SET is_active = true WHERE id = '...';
-- ============================================================================
UPDATE inspirations SET is_active = false
 WHERE source_type = 'scholar' OR arabic_text IS NULL;

-- ============================================================================
-- VERIFICATION QUERY (optional — run to check counts)
-- ============================================================================
-- SELECT category, COUNT(*) as total FROM inspirations GROUP BY category ORDER BY category;
-- Expected output:
-- dua            | 13
-- hayirli_serli  | 15
-- niyet          | 10
-- sabir          | 13
-- sebat          | 13
-- sukur          | 13
-- tevekkul       | 13
-- umut           | 15
-- TOTAL          | 105
-- ============================================================================
