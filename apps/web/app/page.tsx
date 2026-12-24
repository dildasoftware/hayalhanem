import type { Metadata } from 'next';
import Link from 'next/link';
import NightJourney from '../components/landing/NightJourney';
import Tonight from '../components/landing/Tonight';
import Footer from '../components/layout/Footer';
import CiniBand from '../components/scene/CiniBand';
import Header from '../components/layout/Header';

export const metadata: Metadata = {
  title: { absolute: 'HayalHanem: hayalini göğe bırak' },
  description:
    'Hayalini bugün yaz ve mühürle, zamanı gelince sana mektup olarak dönsün. Hicri takvimli manevi günlük.',
};

export default function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <NightJourney />
        <Tonight />

        <section className="bg-cini text-white">
          <CiniBand />
          <figure className="sayfa py-24 md:py-32">
            <blockquote>
              <p
                lang="ar"
                dir="rtl"
                className="font-arapca text-4xl leading-[2] md:text-6xl md:leading-[2]"
              >
                وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ
              </p>
              <p className="mt-8 max-w-2xl text-2xl md:text-3xl">
                Kullarım sana beni sorduğunda, şüphesiz ben çok yakınım.
              </p>
            </blockquote>
            <figcaption className="mt-4 text-xl text-white/85">
              Bakara Suresi, 186
            </figcaption>
          </figure>
          <CiniBand />
        </section>

        <section className="bg-kagit py-24 md:py-32">
          <div className="sayfa grid gap-14 md:grid-cols-[1.1fr_1fr] md:gap-20">
            <div>
              <h2 className="text-baslik">Her gün küçük bir niyet</h2>
              <p className="mt-5 max-w-lg text-xl">
                Her sabah, her Cuma ya da her kandilde tekrarlanacak bir niyet seç. O gün
                geldiğinde hatırlatırız, sen birkaç satır yazarsın. Üst üste yazdıkça
                tesbihin tamamlanır.
              </p>
              <Link href="/gunluk" className="bag mt-6 inline-block text-xl">
                Günlüğe göz at
              </Link>
            </div>
            <div>
              <h2 className="text-baslik">Yazdıkların sende kalır</h2>
              <p className="mt-5 max-w-lg text-xl">
                Diğer kullanıcılar yazdıklarını göremez, reklam için kullanılmaz. Hepsini
                tek dosyada indirebilir ya da hesabını tamamen silebilirsin.
              </p>
              <Link href="/gizlilik" className="bag mt-6 inline-block text-xl">
                Gizliliği oku
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
