import type { Metadata } from 'next';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = {
  title: 'Kullanım şartları',
  robots: { index: false },
};

export default function TermsPage() {
  return (
    <InfoPage title="Kullanım şartları" draft>
      <h2>Hizmet</h2>
      <p>
        HayalHanem kişisel hayal, niyet ve günlük yazılarını saklar, seçtiğin zamanlarda
        hatırlatır. Dini danışmanlık, sağlık ya da psikolojik destek hizmeti değildir.
      </p>
      <h2>Hesabın</h2>
      <p>Şifreni korumak sana aittir. Başkası adına hesap açmamalısın.</p>
      <h2>İçeriğin</h2>
      <p>
        Yazdıkların sana aittir. Hukuka aykırı içerik saklamak için hizmeti
        kullanmamalısın.
      </p>
      <h2>Kesinti ve değişiklik</h2>
      <p>
        Hatırlatmaları zamanında göndermek için çalışırız ama e-postanın ulaşacağını
        garanti edemeyiz. Önemli tarihler için tek kaynağın HayalHanem olmasın.
      </p>
      <h2>Ücretli planlar</h2>
      <p>[Satış başlamadan önce mesafeli satış ve iade koşulları eklenecek.]</p>
    </InfoPage>
  );
}
