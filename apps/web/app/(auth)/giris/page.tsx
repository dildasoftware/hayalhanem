import { Metadata } from 'next';
import LoginForm from '../../../components/forms/LoginForm';
import Link from 'next/link';
import { withNext } from '../../../lib/nextPath';

export const metadata: Metadata = {
  title: 'Giriş Yap',
  description: 'HayalHanem hesabına giriş yap.',
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { devam?: string | string[] };
}) {
  return (
    <div className="">
      <div className="mb-8">
        <h1 className="text-baslik text-murekkep mb-2">Hoş geldin</h1>
        <p className="text-murekkep/80">Hayallerin seni bekliyordu.</p>
      </div>

      <LoginForm />

      <Link
        href="/sifremi-unuttum"
        className="mt-5 inline-block text-murekkep/80 hover:text-lal"
      >
        Şifremi unuttum
      </Link>

      <div className="mt-6 text-xl">
        Hesabın yok mu?{' '}
        <Link
          href={withNext('/kayit', searchParams.devam)}
          className="text-cini hover:underline"
        >
          Hemen kayıt ol
        </Link>
      </div>
    </div>
  );
}
