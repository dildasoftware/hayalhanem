import type { Metadata } from 'next';
import InfoPage from '../../../components/layout/InfoPage';

export const metadata: Metadata = { title: 'İletişim' };

export default function ContactPage() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  return (
    <InfoPage title="İletişim" intro="Bir sorun mu yaşadın, bir fikrin mi var?">
      {email ? (
        <p>
          Bize <a href={`mailto:${email}`}>{email}</a> adresinden yazabilirsin.
        </p>
      ) : (
        <p>İletişim adresimiz yakında burada olacak.</p>
      )}
    </InfoPage>
  );
}
