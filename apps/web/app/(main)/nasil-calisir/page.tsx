import type { Metadata } from 'next';
import Link from 'next/link';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'Nasıl çalışır?',
  description: 'Hayalini yaz, mühürle, zamanı gelince sana geri dönsün.',
};

export default function HowItWorksPage() {
  return (
    <InfoPage
      title="Nasıl çalışır?"
      intro="HayalHanem, bugünkü niyetini gelecekteki sana ulaştıran bir zaman kapsülü."
    >
      <h2>Hayalini yaz ve mühürle</h2>
      <p>
        Neyi, neden istediğini kendi cümlelerinle anlat. Ne zaman hatırlamak istediğini
        seç ve mühürle. Yazın, ilk hatırlatma gününe kadar kapalı durur; istersen yine de
        açıp okuyabilirsin.
      </p>
      <h2>Bahçende büyüsün</h2>
      <p>
        Mühürlediğin her hayal bahçende bir filiz olur. Onu gerçekleştirecek küçük adımlar
        yaz; tamamladığın her adımda fidan boy atar, ağaç olur. Hayalin gerçekleştiğinde
        çiçek açar. Beklemek ağacı soldurmaz, adımını geri alman dışında hiçbir şey onu
        küçültmez.
      </p>
      <h2>Zamanı gelince sana dönsün</h2>
      <p>
        Bir hafta, birkaç ay ya da bir yıl seç. Günü gelince haber alırsın: e-postayla ve
        istersen telefonuna bildirimle. Hayalinin gerçekleştiğini, yolda olduğunu ya da
        henüz zamanı olmadığını işaretler, dilersen kendine bir not bırakırsın.
      </p>
      <h2>Sevdiğine mektup gönder</h2>
      <p>
        Annene ya da dostuna yaz, bir gün seç, mühürle ve bağlantısını kendin gönder. O
        gün gelince hesap açmadan mührü kırar, açtığını sana haber veririz.
      </p>
      <h2>Haneni kur</h2>
      <p>
        Aileni ya da dostlarını bir bağlantıyla çağır. Paylaştığınız hayaller ortak bir
        bahçede büyür, birbirinize âmin dersiniz. Birlikte bir mektup yazın; seçtiğiniz
        gün hepinize aynı anda açılsın.
      </p>
      <h2>Niyetini diri tut</h2>
      <p>
        Her gün, her Cuma, ayda bir ya da kandillerde tekrarlanan niyetler ekle. Günlüğüne
        yazdıkların miladi ve hicri tarihiyle saklanır.
      </p>
      <p>
        <Link href="/hayal-yaz">İlk hayalini mühürle</Link>
      </p>
    </InfoPage>
  );
}
