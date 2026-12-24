import Link from 'next/link';
import Landscape from '../components/scene/Landscape';
import Stars from '../components/scene/Stars';

export default function NotFound() {
  return (
    <main className="gece relative min-h-screen overflow-hidden bg-gradient-to-b from-gece to-[#2F4FBE] text-white">
      <Stars />
      <Landscape className="h-[50svh]" />
      <div className="sayfa relative pt-[18svh]">
        <h1 className="text-baslik">Bu yol bir yere çıkmıyor</h1>
        <p className="mb-6 mt-3 text-xl">
          Aradığın sayfa yok ya da taşınmış. Evin ışığı hâlâ yanıyor.
        </p>
        <Link href="/" className="bag text-xl">
          Eve dön
        </Link>
      </div>
    </main>
  );
}
