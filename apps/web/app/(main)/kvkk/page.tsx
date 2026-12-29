import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'KVKK aydınlatma metni',
  robots: { index: false },
};

export default function KvkkPage() {
  return (
    <InfoPage title="KVKK aydınlatma metni" draft>
      <h2>Veri sorumlusu</h2>
      <p>[Yayından önce doldurulacak: ad veya unvan, adres, iletişim]</p>
      <h2>İşlenen veriler ve amaçları</h2>
      <ul>
        <li>Kimlik ve iletişim (ad, e-posta): hesap açmak ve hatırlatma göndermek</li>
        <li>İçerik (hayal, niyet, günlük): sana hizmeti sunmak</li>
        <li>İşlem güvenliği (IP, zaman): kötüye kullanımı önlemek</li>
      </ul>
      <h2>Özel nitelikli veriler</h2>
      <p>
        Yazdıkların dini inanç, sağlık gibi özel nitelikli veri içerebilir. Bunların
        işlenmesi için [hukuki dayanak ve açık rıza metni hukukçuyla netleştirilecek].
      </p>
      <h2>Aktarım</h2>
      <p>
        Veriler altyapı sağlayıcılarına (Vercel, Supabase, Resend ve bildirimi açarsan
        tarayıcının bildirim servisi) aktarılır; sunucular yurt dışında olabilir. [Yurt
        dışı aktarım dayanağı netleştirilecek.]
      </p>
      <h2>Saklama süresi</h2>
      <p>Verilerin hesabın açık olduğu sürece saklanır, hesabını sildiğinde silinir.</p>
      <h2>Hakların</h2>
      <p>
        Verilerinin işlenip işlenmediğini öğrenme, düzeltilmesini ve silinmesini isteme
        hakkın var. Çoğunu <Link href="/ayarlar">Ayarlar</Link> sayfasından kendin
        yapabilir, diğerleri için <Link href="/iletisim">bize yazabilirsin</Link>.
      </p>
    </InfoPage>
  );
}
