import { Metadata } from 'next';
import LoginForm from '../../../components/forms/LoginForm';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Giriş Yap | HayalHanem',
  description: 'HayalHanem hesabınıza giriş yapın.',
};

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-playfair font-bold text-surface mb-2">Hoş Geldiniz</h1>
        <p className="text-surface/70 font-crimson">Hayallerinizi mühürlemeye devam edin.</p>
      </div>

      <LoginForm />

      <div className="mt-6 text-center text-surface/70 text-sm">
        Hesabınız yok mu?{' '}
        <Link href="/kayit" className="text-accent hover:underline font-medium">
          Hemen Kayıt Olun
        </Link>
      </div>
    </div>
  );
}
