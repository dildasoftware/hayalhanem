import Footer from '../../components/layout/Footer';
import Header from '../../components/layout/Header';
import { isDemoMode } from '../../lib/supabase';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-grow">{children}</main>
      {isDemoMode && (
        <p className="bg-safran px-5 py-3 text-center text-murekkep">
          Demo modu: yazdıkların yalnızca bu tarayıcıda saklanır, e-posta gönderilmez.
        </p>
      )}
      <Footer />
    </div>
  );
}
