import type { Metadata } from 'next';
import Link from 'next/link';
import NightJourney from '../components/landing/NightJourney';
import Verse from '../components/landing/Verse';
import Tonight from '../components/landing/Tonight';
import Envelope from '../components/dashboard/Envelope';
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

        <section className="gece bg-gece py-24 text-white md:py-32">
          <div className="sayfa grid items-center gap-10 md:grid-cols-2 md:gap-20">
            <div>
              <h2 className="text-baslik">Sevdiğine mühürlü bir mektup</h2>
              <p className="mt-5 max-w-lg text-xl">
                Annene, dostuna, uzaktaki kardeşine yaz. Bağlantısını gönder; zarfı hemen
                görsün, mektubu seçtiğin gün açsın. Okumak için hesap açması gerekmez.
              </p>
              <Link
                href="/mektup"
                className="mt-7 inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold hover:bg-lal-koyu"
              >
                Mektup yaz
              </Link>
            </div>
            <Envelope
              sealed
              locked
              note={
                <>
                  <span className="block font-display text-2xl">Canım annem</span>
                  Bayram sabahı açılacak
                </>
              }
            />
          </div>
        </section>

        <section className="bg-cini text-white">
          <CiniBand />
          <Verse />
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
