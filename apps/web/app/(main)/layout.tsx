import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import { isDemoMode } from '../../lib/supabase';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-primary">
      <Header />

      <main className="flex-grow pt-24 pb-16">
        {isDemoMode && (
          <p className="container mx-auto mb-8 px-4 text-surface/70">
            Demo modu: yazdıkların yalnızca bu tarayıcıda saklanır, e-posta gönderilmez.
          </p>
        )}
        {children}
      </main>

      <Footer />
    </div>
  );
}
