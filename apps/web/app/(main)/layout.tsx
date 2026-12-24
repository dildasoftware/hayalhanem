import Header from '../../components/layout/Header';
import Footer from '../../components/layout/Footer';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-primary bg-[url('/bg-noise.png')]">
      <Header />
      
      <main className="flex-grow pt-24 pb-16">
        {children}
      </main>

      <Footer />
    </div>
  );
}
