import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = { title: 'Sık sorulan sorular' };

export default function FaqPage() {
  return (
    <InfoPage title="Sık sorulan sorular">
      <h2>Yazdıklarımı kim okuyabilir?</h2>
      <p>
        Diğer kullanıcılar okuyamaz. Hanenle paylaştığın hayalin yalnızca adı ve ağacı
        hane halkına görünür. Yazıların veritabanında hesabına bağlı olarak saklanır;
        sistemi işleten kişinin teknik erişimi vardır. Ayrıntılar{' '}
        <Link href="/gizlilik">gizlilik politikasında</Link>.
      </p>
      <h2>Mühürlediğim hayali değiştirebilir miyim?</h2>
      <p>
        Hayır. Mühür, bugünkü halini olduğu gibi saklamak için var. Hatırlatmalara yanıt
        verirken not ekleyebilir ya da hayali tamamen bırakabilirsin.
      </p>
      <h2>Ağacım nasıl büyür?</h2>
      <p>
        Yalnızca tamamladığın adımlarla. Bir hayale en fazla 12 adım ekleyebilirsin.
        İbadetlerin, niyetlerin ve günlüğün puana çevrilmez.
      </p>
      <h2>Sevdiğim mektubumu nasıl okuyacak?</h2>
      <p>
        Mektubu mühürleyince sana bir bağlantı veririz, onu sen gönderirsin. Zarfı hemen
        görür, mektup seçtiğin gün açılır. Hesap açması gerekmez. Bağlantıyı alan herkes
        okuyabileceği için yalnızca ona gönder. Fikrini değiştirirsen{' '}
        <Link href="/mektup">mektubu geri alabilirsin</Link>, bağlantı artık açılmaz.
      </p>
      <h2>Haneden ayrılırsam ne olur?</h2>
      <p>
        Paylaştığın hayaller yeniden yalnızca senin olur. Ortak mektuplara yazdığın
        sayfalar hanede kalır; istemiyorsan ayrılmadan önce silebilirsin.
      </p>
      <h2>Hatırlatma gelmezse ne yapmalıyım?</h2>
      <p>
        Mektubun günü gelince her durumda bahçende açılır. E-posta için spam klasörüne
        bak. <Link href="/ayarlar">Ayarlar</Link> sayfasında e-postaların açık olduğunu
        kontrol et; oradan telefon bildirimini de açabilirsin.
      </p>
      <h2>Kandil tarihleri nereden geliyor?</h2>
      <p>
        Diyanet İşleri Başkanlığının dini günler takviminden. Günlük hicri tarih ise
        hesapla bulunur ve nadiren bir gün farklı olabilir.
      </p>
      <h2>Hesabımı silersem ne olur?</h2>
      <p>
        Profilin, hayallerin, adımların, niyetlerin, günlüğün ve sevdiklerine yazdığın
        mektuplar kalıcı olarak silinir; gönderdiğin bağlantılar da açılmaz. Silmeden önce{' '}
        <Link href="/ayarlar">verilerini indirebilirsin</Link>.
      </p>
    </InfoPage>
  );
}
