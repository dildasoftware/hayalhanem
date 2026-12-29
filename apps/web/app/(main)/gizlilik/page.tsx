import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'Gizlilik politikası',
  robots: { index: false },
};

export default function PrivacyPage() {
  return (
    <InfoPage title="Gizlilik politikası" draft>
      <h2>Hangi verileri saklıyoruz?</h2>
      <ul>
        <li>
          Hesap bilgilerin: adın, e-posta adresin ve şifrenin geri çevrilemeyen özeti
        </li>
        <li>
          Yazdıkların: hayallerin, hatırlatma yanıtların, niyetlerin, günlüğün ve hane
          mektuplarına yazdığın sayfalar
        </li>
        <li>Bildirimi açarsan cihazına bildirim göndermeye yarayan adres</li>
        <li>Teknik kayıtlar: istek zamanı ve IP adresi gibi güvenlik kayıtları</li>
      </ul>
      <p>
        Yazdıkların dini inancına ya da sağlığına dair bilgi içerebilir. Bunlar özel
        nitelikli kişisel veridir; yalnızca sana bu hizmeti sunmak için saklanır.
      </p>
      <h2>Nasıl kullanıyoruz?</h2>
      <p>
        Hayallerini sana göstermek ve seçtiğin zamanlarda e-posta ve bildirim göndermek
        için. Yazdıklarını reklam için kullanmıyor ve satmıyoruz.
      </p>
      <h2>Kimlerle paylaşılıyor?</h2>
      <ul>
        <li>Vercel: sitenin çalıştığı sunucular</li>
        <li>Supabase: veritabanı ve giriş altyapısı</li>
        <li>
          Resend: e-posta gönderimi (hatırlatma e-postası hayalinin başlığını içerir)
        </li>
        <li>
          Bildirimi açarsan tarayıcının bildirim servisi (Google, Apple, Mozilla ya da
          Microsoft); içerik onlara şifreli gider
        </li>
      </ul>
      <p>Bu sağlayıcıların sunucuları yurt dışında olabilir.</p>
      <h2>Kim erişebilir?</h2>
      <p>
        Diğer kullanıcılar yazdıklarını göremez. Bir haneye katılırsan oradakiler adını,
        paylaşmayı seçtiğin hayallerin adını ve ağacını, âminlerini ve ortak mektuplara
        yazdığın sayfaları (açılış gününden sonra) görür. Sevdiğine yazdığın mektubu,
        gönderdiğin bağlantıyı alan herkes açılış gününden sonra okuyabilir; hitabı,
        imzanı ve açılış gününü ise hemen görür. Mektubu ilk açtığı zamanı saklar ve sana
        bildiririz. Veriler uçtan uca şifreli değildir; sistemi işleten kişinin teknik
        erişimi vardır.
      </p>
      <h2>Hakların</h2>
      <p>
        <Link href="/ayarlar">Ayarlar</Link> sayfasından verilerini indirebilir,
        e-postaları kapatabilir ve hesabını kalıcı olarak silebilirsin. Ayrıntılar{' '}
        <Link href="/kvkk">KVKK aydınlatma metninde</Link>.
      </p>
    </InfoPage>
  );
}
