import Footer from '../../components/layout/Footer';
import Header from '../../components/layout/Header';
import { isDemoMode } from '../../lib/supabase';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#icerik"
        className="sr-only z-50 bg-kagit px-5 py-3 text-xl font-bold focus:not-sr-only focus:absolute focus:left-3 focus:top-3"
      >
        İçeriğe geç
      </a>
      <Header />
      <main id="icerik" tabIndex={-1} className="flex-grow focus:outline-none">
        {children}
      </main>
      {isDemoMode && (
        <p className="bg-safran px-5 py-3 text-center text-murekkep">
          Demo modu: yazdıkların yalnızca bu tarayıcıda saklanır, e-posta gönderilmez.
        </p>
      )}
      <Footer />
    </div>
  );
}
