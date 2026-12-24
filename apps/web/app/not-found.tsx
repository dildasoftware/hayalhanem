import Link from 'next/link';
import World from '../components/world/World';

export default function NotFound() {
  return (
    <main className="gece relative min-h-screen overflow-hidden bg-gece text-white">
      <World view="yolculuk" hour="gece" />
      <div className="perde absolute inset-0" />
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
