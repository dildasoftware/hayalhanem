import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-4xl font-bold">Bu sayfa gökyüzünde kaybolmuş</h1>
      <p className="text-lg text-surface/70">Aradığın adres yok ya da taşınmış.</p>
      <Link href="/" className="text-accent underline underline-offset-4">
        Ana sayfaya dön
      </Link>
    </main>
  );
}
