import { Metadata } from 'next';
import LoginForm from '../../../components/forms/LoginForm';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Giriş Yap',
  description: 'HayalHanem hesabına giriş yap.',
};

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-playfair font-bold text-surface mb-2">Hoş geldin</h1>
        <p className="text-surface/70 font-crimson">Hayallerin seni bekliyordu.</p>
      </div>

      <LoginForm />

      <Link
        href="/sifremi-unuttum"
        className="mt-4 text-sm text-surface/70 hover:text-accent"
      >
        Şifremi unuttum
      </Link>

      <div className="mt-6 text-center text-surface/70 text-sm">
        Hesabın yok mu?{' '}
        <Link href="/kayit" className="text-accent hover:underline font-medium">
          Hemen kayıt ol
        </Link>
      </div>
    </div>
  );
}
