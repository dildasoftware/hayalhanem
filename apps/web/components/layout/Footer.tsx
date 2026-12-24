import Link from 'next/link';

/**
 * Footer component with Islamic geometric top border
 */
export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative bg-primary text-surface/70 pt-16 pb-8 border-t border-white/5 overflow-hidden">
      {/* Decorative top border */}
      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-accent/50 to-transparent"></div>

      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4 group">
              <span className="text-2xl font-playfair font-bold text-surface tracking-wide group-hover:text-accent transition-colors">
                HayalHanem
              </span>
            </Link>
            <p className="text-sm leading-relaxed mb-6">
              Hayallerini gökyüzüne bırak, zamanı geldiğinde sana umut dolu bir hatırlatma
              olarak geri dönsün. İslami değerlerle harmanlanmış ilk dijital zaman
              kapsülü.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-surface font-playfair font-semibold mb-4 text-lg">
              Keşfet
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="hover:text-accent transition-colors">
                  Ana Sayfa
                </Link>
              </li>
              <li>
                <Link href="/hayal-yaz" className="hover:text-accent transition-colors">
                  Hayal Yaz
                </Link>
              </li>
              <li>
                <Link href="/ilham" className="hover:text-accent transition-colors">
                  İlham Köşesi
                </Link>
              </li>
              <li>
                <Link href="/abonelik" className="hover:text-accent transition-colors">
                  Planlar
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-surface font-playfair font-semibold mb-4 text-lg">
              Destek
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/sss" className="hover:text-accent transition-colors">
                  Sık Sorulan Sorular
                </Link>
              </li>
              <li>
                <Link href="/iletisim" className="hover:text-accent transition-colors">
                  İletişim
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-surface font-playfair font-semibold mb-4 text-lg">
              Yasal
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/gizlilik" className="hover:text-accent transition-colors">
                  Gizlilik politikası
                </Link>
              </li>
              <li>
                <Link href="/kvkk" className="hover:text-accent transition-colors">
                  KVKK aydınlatma metni
                </Link>
              </li>
              <li>
                <Link href="/sartlar" className="hover:text-accent transition-colors">
                  Kullanım şartları
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-white/5 text-xs text-surface/50">
          <p>&copy; {currentYear} HayalHanem. Tüm hakları saklıdır.</p>
          <p className="mt-2 md:mt-0 flex items-center gap-1">Sevgi ve duayla</p>
        </div>
      </div>
    </footer>
  );
}
