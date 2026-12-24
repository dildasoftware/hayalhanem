import { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Dashboard | HayalHanem',
  description: 'Hayallerini takip et.',
};

export default function DashboardPage() {
  // In a real implementation, we would fetch data from our API here
  // For now we'll render a beautiful static dashboard frame
  
  return (
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-playfair font-bold text-surface mb-2">Hayallerim</h1>
          <p className="text-surface/70 font-crimson text-lg">Zaman kapsülüne bıraktığın umut tohumları...</p>
        </div>
        
        <Link 
          href="/hayal-yaz"
          className="px-6 py-3 bg-accent text-primary font-medium rounded-full hover:bg-accent/90 transition-all shadow-glow flex items-center gap-2"
        >
          <span>✨ Yeni Hayal Mühürle</span>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:border-accent/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-accent/20 transition-all"></div>
          <p className="text-surface/60 text-sm uppercase tracking-wider mb-2 font-medium">Toplam Hayal</p>
          <p className="text-5xl font-playfair font-bold text-surface">3</p>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:border-accent/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-accent/20 transition-all"></div>
          <p className="text-surface/60 text-sm uppercase tracking-wider mb-2 font-medium">Gerçekleşen</p>
          <p className="text-5xl font-playfair font-bold text-accent">0</p>
        </div>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden group hover:border-accent/30 transition-colors">
          <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-accent/20 transition-all"></div>
          <p className="text-surface/60 text-sm uppercase tracking-wider mb-2 font-medium">Sıradaki Hatırlatma</p>
          <p className="text-2xl font-playfair font-bold text-surface mt-2">15 Ağustos 2026</p>
        </div>
      </div>

      {/* Empty State / Timeline */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-10 text-center flex flex-col items-center">
        <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-6">
          <span className="text-4xl">📜</span>
        </div>
        <h3 className="text-2xl font-playfair text-surface mb-3">Henüz bir hayal mühürlemedin</h3>
        <p className="text-surface/60 font-crimson text-lg max-w-md mx-auto mb-8">
          İlk hayalini yazarak gelecekteki sana umut dolu bir mesaj gönder.
        </p>
        <Link 
          href="/hayal-yaz"
          className="px-8 py-3 bg-white/10 text-surface font-medium rounded-full hover:bg-white/20 transition-all border border-white/20"
        >
          Hayal Yazmaya Başla
        </Link>
      </div>
    </div>
  );
}
