import { Metadata } from 'next';
import RegisterForm from '../../../components/forms/RegisterForm';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kayıt Ol | HayalHanem',
  description: 'HayalHanem\'e kayıt olun ve ilk hayalinizi mühürleyin.',
};

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-playfair font-bold text-surface mb-2">Aramıza Katılın</h1>
        <p className="text-surface/70 font-crimson">İlk hayalinizi gökyüzüne bırakın.</p>
      </div>

      <RegisterForm />

      <div className="mt-6 text-center text-surface/70 text-sm">
        Zaten hesabınız var mı?{' '}
        <Link href="/giris" className="text-accent hover:underline font-medium">
          Giriş Yapın
        </Link>
      </div>
    </div>
  );
}
