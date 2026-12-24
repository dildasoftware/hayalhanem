import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';
import StarField from '../../components/animations/StarField';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col">
      <StarField />
      <Header />
      
      <main className="flex-grow flex items-center justify-center relative z-10 pt-20 pb-10 px-4">
        <div className="w-full max-w-md bg-primary/60 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
          {/* Decorative elements */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/20 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            {children}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
