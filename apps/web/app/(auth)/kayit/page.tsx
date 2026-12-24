import { Metadata } from 'next';
import RegisterForm from '../../../components/forms/RegisterForm';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Kayıt Ol',
  description: "HayalHanem'e kayıt ol ve ilk hayalini mühürle.",
};

export default function RegisterPage() {
  return (
    <div className="">
      <div className="mb-8">
        <h1 className="text-baslik text-murekkep mb-2">Aramıza katıl</h1>
        <p className="text-murekkep/80">İlk hayalini gökyüzüne bırak.</p>
      </div>

      <RegisterForm />

      <div className="mt-6 text-xl">
        Zaten hesabın var mı?{' '}
        <Link href="/giris" className="text-cini hover:underline">
          Giriş yap
        </Link>
      </div>
    </div>
  );
}
