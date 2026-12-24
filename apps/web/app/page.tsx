import { Metadata } from 'next';
import Link from 'next/link';
import StarField from '../components/animations/StarField';
import MoonRise from '../components/animations/MoonRise';
import InspirationSlider from '../components/animations/InspirationSlider';
import GeometricPattern from '../components/islamic/GeometricPattern';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';

export const metadata: Metadata = {
  title: 'HayalHanem | Hayallerini Gökyüzüne Bırak',
  description: 'İslami değerlerle harmanlanmış ilk dijital zaman kapsülü.',
};

export default function LandingPage() {
  const mockInspirations = [
    {
      id: '1',
      text: 'Olur ki hoşunuza gitmeyen bir şey sizin için hayırlıdır ve olur ki sevdiğiniz bir şey de sizin için şerdir. Allah bilir de siz bilmezsiniz.',
      arabic_text: 'وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ',
      source: 'Bakara Suresi, 216',
    },
    {
      id: '2',
      text: 'Şüphesiz her zorlukla beraber bir kolaylık vardır.',
      arabic_text: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا',
      source: 'İnşirah Suresi, 5',
    },
    {
      id: '3',
      text: 'Allah, kimseye gücünün yettiğinden fazlasını yüklemez.',
      arabic_text: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
      source: 'Bakara Suresi, 286',
    },
  ];

  return (
    <div className="min-h-screen bg-primary overflow-x-hidden selection:bg-accent/30 selection:text-surface">
      <Header />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-20 pb-32 overflow-hidden">
        <StarField />
        <div className="absolute top-20 right-[10%] md:right-[20%] opacity-80">
          <MoonRise />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center mt-12 md:mt-20">
            <div className="inline-block px-4 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-accent font-medium text-sm tracking-widest uppercase mb-8 backdrop-blur-sm animate-fade-in-up">
              DİJİTAL ZAMAN KAPSÜLÜ
            </div>

            <h1
              className="text-5xl md:text-7xl lg:text-8xl font-playfair font-bold text-surface leading-tight mb-8 animate-fade-in-up"
              style={{ animationDelay: '0.1s' }}
            >
              Hayallerini{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-[#e6d08c]">
                Gökyüzüne
              </span>{' '}
              Bırak
            </h1>

            <p
              className="text-xl md:text-2xl font-crimson text-surface/80 leading-relaxed mb-12 max-w-2xl mx-auto animate-fade-in-up"
              style={{ animationDelay: '0.2s' }}
            >
              Bugün niyet et, mühürle ve zamana bırak. Günü geldiğinde sana umut dolu bir
              hatırlatma olarak geri dönsün.
            </p>

            <div
              className="flex flex-col sm:flex-row items-center justify-center gap-5 animate-fade-in-up"
              style={{ animationDelay: '0.3s' }}
            >
              <Link
                href="/hayal-yaz"
                className="px-8 py-4 w-full sm:w-auto bg-accent text-primary text-lg font-medium rounded-full hover:bg-accent/90 transform hover:scale-105 transition-all shadow-glow text-center"
              >
                İlk Hayalini Mühürle ✨
              </Link>
              <Link
                href="/nasil-calisir"
                className="px-8 py-4 w-full sm:w-auto bg-white/5 text-surface border border-white/10 text-lg font-medium rounded-full hover:bg-white/10 transition-all text-center"
              >
                Nasıl Çalışır?
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce flex flex-col items-center opacity-50">
          <span className="text-xs text-surface/60 uppercase tracking-widest mb-2 font-medium">
            Keşfet
          </span>
          <svg
            className="w-5 h-5 text-surface/60"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </section>

      {/* Inspiration Slider Section */}
      <section className="py-24 bg-primary relative border-t border-white/5">
        <GeometricPattern opacity={0.02} />
        <div className="container mx-auto px-4 relative z-10">
          <InspirationSlider items={mockInspirations} />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-[#0a1532] relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-playfair font-bold text-surface mb-6">
              Neden HayalHanem?
            </h2>
            <p className="text-xl font-crimson text-surface/70 max-w-2xl mx-auto">
              Sadece bir not defteri değil, manevi bir yolculuk arkadaşı.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors group">
              <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">⏳</span>
              </div>
              <h3 className="text-2xl font-playfair font-bold text-surface mb-4">
                Zaman Kapsülü
              </h3>
              <p className="text-surface/70 font-crimson text-lg leading-relaxed">
                Hayallerini yaz ve mühürle. Seçtiğin aralıklarla (1, 3, 6, 12 ay) sistem
                sana o günkü hissiyatını hatırlatsın.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors group">
              <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">📖</span>
              </div>
              <h3 className="text-2xl font-playfair font-bold text-surface mb-4">
                İslami İlham
              </h3>
              <p className="text-surface/70 font-crimson text-lg leading-relaxed">
                Her mailde ve panelinde Kur'an-ı Kerim'den umut dolu ayetler, hadisler ve
                alimlerden sözler bul.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white/5 border border-white/10 p-8 rounded-3xl hover:bg-white/10 transition-colors group">
              <div className="w-14 h-14 bg-accent/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className="text-2xl font-playfair font-bold text-surface mb-4">
                Tam Gizlilik
              </h3>
              <p className="text-surface/70 font-crimson text-lg leading-relaxed">
                Duaların ve hayallerin sadece seninle Allah arasında. Verilerin uçtan uca
                güvende ve kimseyle paylaşılmaz.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <GeometricPattern opacity={0.05} color="#c9a84c" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-accent/10 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-5xl font-playfair font-bold text-surface mb-8">
            Kendi Zaman Kapsülünü Oluştur
          </h2>
          <p className="text-2xl font-crimson text-surface/80 mb-12 max-w-2xl mx-auto">
            İlk hayalini mühürlemek için ücretsiz hesap oluştur.
          </p>
          <Link
            href="/kayit"
            className="inline-block px-10 py-5 bg-accent text-primary text-xl font-bold rounded-full hover:bg-accent/90 transform hover:scale-105 transition-all shadow-[0_0_40px_rgba(201,168,76,0.4)]"
          >
            Hemen Başla
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
