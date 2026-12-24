# Veri raporu

Aralık 2026 araştırması. İki soruya cevap verir: elimizdeki veri sağlam mı, hangi veri kaynakları işimize yarar? Hukuki kısımlar bilgi amaçlıdır; yayından önce bir hukukçu bakmalıdır.

## 1. İlham kütüphanesinin denetimi

`seed.sql` içindeki 105 söz, açık Kur'an ve hadis metinleriyle karşılaştırıldı.

| Tür                 | Toplam | Kaynağıyla uyuşan | Gizlenen |
| ------------------- | ------ | ----------------- | -------- |
| Ayet                | 47     | 47                | 0        |
| Hadis ve dua        | 30     | 25                | 5        |
| Âlim ve sahabe sözü | 28     | 0                 | 28       |

**Yapılanlar**

- `inspirations.verified` alanı eklendi. API, günlük seçim ve veritabanı kuralı yalnızca `verified` olan sözleri gösterir.
- Ayette olmayan ekler taşıyan ya da eksik kalan mealler düzeltildi: Yusuf 87, A'raf 156, Fatiha 2, Nahl 53, Ahkaf 13. Bakara 216 yalnızca ilgili bölümüyle alındı.
- Hadislerde "Dua ibadetin özüdür" çevirisi, yanındaki Arapça metne göre "ta kendisidir" oldu; iki metin kitaptaki lafza çekildi, bir künye düzeltildi.
- `npm run verify-sources -w packages/database` yeni eklenen sözleri aynı şekilde denetler.

**Gizlenen sözler neden gizli?** Âlim sözlerinin çoğunda eser ve sayfa yok, bir kısmı günümüz kişisel gelişim cümlesi. Örneğin "Bir kapı kapandığında…" sözü İbn Kayyım'a yazılmıştı; Batı'da Alexander Graham Bell'e atfedilerek bilinir. Kaynağı eser ve sayfasıyla bulunan söz `verified = true` yapılıp açılabilir.

**Aracın sınırı.** Arapça metnin kaynakta geçtiğini gösterir. Türkçe mealin isabetini, hadisin sıhhat derecesini ve bab numarasını denetlemez; bunları ilahiyat bilgisi olan biri okumalıdır.

## 2. İşimize yarayacak kaynaklar

| Kaynak                                                                                                               | Ne sağlar                                              | Şartı                                                                                                             | Karar                                               |
| -------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| [HadeethEnc](https://hadeethenc.com/bn/api-docs)                                                                     | Türkçesi olan, derecesi belli hadisler; anahtarsız API | Metin değişmez, kaynak gösterilir. Ücretli uygulamada da kullanılır ama hadisler ödeme duvarının arkasına konamaz | **Kullan.** Hadis kütüphanesini buradan büyüt       |
| [Tanzil](https://tanzil.net/docs/Text_License) Arapça metin                                                          | Denetlenmiş Kur'an metni                               | CC BY 3.0; metin değişmez, tanzil.net bağlantısı verilir                                                          | **Kullan**                                          |
| [Tanzil mealleri](https://opus.nlpl.eu/Tanzil/corpus/version/Tanzil)                                                 | Türkçe mealler                                         | Yalnızca ticari olmayan kullanım; aksi halde çevirmen ya da yayıncı izni                                          | Ücretli plan varken izinsiz **kullanma**            |
| [QuranEnc](https://quranenc.com/fa/browse/thai_rwwad) mealleri                                                       | İndirilebilir mealler                                  | Değiştirmeden, kaynak ve sürüm belirterek yayımlanabilir                                                          | **Aday.** Türkçe mealin kendi şart sayfası okunmalı |
| [Diyanet Awqat Salah](https://github.com/besanur/AwqatSalah)                                                         | Resmî namaz vakitleri                                  | Kullanıcı adı ve parola gerekir                                                                                   | Ramazan modu için **başvur**                        |
| [Umami](https://beancount.io/blog/2026/12/12/plausible-vs-fathom-vs-umami-privacy-analytics-small-business-guide.md) | Çerezsiz ziyaret ölçümü                                | MIT; kendi PostgreSQL'imizde çalışır                                                                              | Yayınla birlikte **kur**                            |

`fawazahmed0/quran-api` ve `hadith-api` yalnızca denetimde kullanılır; metinleri uygulamaya kopyalanmaz.

## 3. Gizlilik

- Dini inanç, KVKK'nın [özel nitelikli](https://hukukcularevi.com/ozel-nitelikli-kisisel-veriler-kvkk-6/) saydığı verilerdendir. Dua ve manevi günlük bunu açığa çıkarabilir; kayıtta ayrı bir açık rıza kutusu gerekip gerekmediği hukukçuya sorulmalı.
- Supabase ve Resend yurt dışındaysa bu bir yurt dışı aktarımıdır. Standart sözleşme yolu seçilirse imzadan sonra [5 iş günü içinde](https://www.erdem-erdem.av.tr/bilgi-bankasi/standart-sozlesme-bildirim-modulu-hakkinda-kamuoyu-duyurusu) Kuruma bildirilir.
- Supabase, `pgsodium` ile sütun şifrelemeyi artık [önermiyor](https://supabase.com/docs/guides/database/extensions/pgsodium). Mektup ve günlük metni şifrelenecekse bu, API katmanında yapılmalı (AES-256-GCM, anahtar ortam değişkeninde).

## 4. Ürünü iyileştirecek araştırma

- [Rutchick ve ark., 2018](https://www.columbia.edu/~ms4992/Pubs/2018_Rutchick-Slepian-Reyes-Pleskus-Hershfield_JEPA.pdf): 20 yıl sonraki kendine yazanlar, 3 ay sonrakine yazanlardan daha çok egzersiz yaptı. Öneri: 5 ve 10 yıllık mektup seçeneği.
- [Future You makalesinin aktardığı çalışma](https://arxiv.org/pdf/2405.12514): Mektubu yazıp gelecekteki kendisi olarak cevaplayan öğrencilerde gelecekle bağ, yalnızca yazanlara göre daha çok arttı. Öneri: mektup açılınca "geçmişteki sana cevap yaz" adımı.

## 5. Ne ölçmeliyiz?

Metin içeriği asla ölçülmez; yalnızca sayılar:

1. Kayıt olanların kaçı ilk mektubunu mühürledi?
2. Gelen mektupların kaçı açıldı, kaçı yanıtlandı?
3. 30. ve 90. günde kaç kişi geri döndü?
4. Gerçekleşen hayal oranı (anonim toplam).

## 6. Sıradaki işler

1. Supabase projesini kur, şemayı yükle (sen).
2. Gizlenen 33 sözü ehline okut; 72 sözün mealini bir kez gözden geçirt.
3. HadeethEnc'ten Türkçe hadisleri kaynak ve derecesiyle içe aktar.
4. Mektup ve günlük metnini API katmanında şifrele.
5. "Geçmişteki sana cevap yaz" adımı ve 5/10 yıllık mektup.
6. Umami ve dört ölçüm.
