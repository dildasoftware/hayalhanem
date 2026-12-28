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
      <h2>Haneden ayrılırsam ne olur?</h2>
      <p>
        Paylaştığın hayaller yeniden yalnızca senin olur. Ortak mektuplara yazdığın
        sayfalar hanede kalır; istemiyorsan ayrılmadan önce silebilirsin.
      </p>
      <h2>Hatırlatma e-postası gelmezse ne yapmalıyım?</h2>
      <p>
        Önce spam klasörüne bak. <Link href="/ayarlar">Ayarlar</Link> sayfasında
        e-postaların açık olduğunu da kontrol et.
      </p>
      <h2>Kandil tarihleri nereden geliyor?</h2>
      <p>
        Diyanet İşleri Başkanlığının dini günler takviminden. Günlük hicri tarih ise
        hesapla bulunur ve nadiren bir gün farklı olabilir.
      </p>
      <h2>Hesabımı silersem ne olur?</h2>
      <p>
        Profilin, hayallerin, adımların, niyetlerin ve günlüğün kalıcı olarak silinir.
        Silmeden önce <Link href="/ayarlar">verilerini indirebilirsin</Link>.
      </p>
    </InfoPage>
  );
}
