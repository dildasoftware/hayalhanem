import { Metadata } from 'next';
import RegisterForm from '../../../components/forms/RegisterForm';
import Link from 'next/link';
import { withNext } from '../../../lib/nextPath';

export const metadata: Metadata = {
  title: 'Kayıt Ol',
  description: "HayalHanem'e kayıt ol ve ilk hayalini mühürle.",
};

export default function RegisterPage({
  searchParams,
}: {
  searchParams: { devam?: string | string[] };
}) {
  return (
    <div className="">
      <div className="mb-8">
        <h1 className="text-baslik text-murekkep mb-2">Aramıza katıl</h1>
        <p className="text-murekkep/80">
          {searchParams.devam === '/mektup'
            ? 'Mektubun bu cihazda duruyor. Hesabını açınca mühürleyeceksin.'
            : 'İlk hayalini gökyüzüne bırak.'}
        </p>
      </div>

      <RegisterForm />

      <div className="mt-6 text-xl">
        Zaten hesabın var mı?{' '}
        <Link href={withNext('/giris', searchParams.devam)} className="bag">
          Giriş yap
        </Link>
      </div>
    </div>
  );
}
