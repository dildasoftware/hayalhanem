import Link from 'next/link';
import NightScene from '../components/scene/NightScene';

export default function NotFound() {
  return (
    <main className="gece relative min-h-screen overflow-hidden bg-gece text-white">
      <NightScene height="h-[50svh]" />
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
