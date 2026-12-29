import Link from 'next/link';
import { MOODS } from '@hayalhanem/shared';

/** Panelde tek dokunuşla hâlini seçme. Seçim adresin # kısmında kalır, sunucuya gitmez. */
export default function MoodInvite() {
  return (
    <section aria-labelledby="mood-heading" className="bg-kagit p-6 md:p-10">
      <h2 id="mood-heading" className="text-baslik">
        Bugün nasılsın?
      </h2>
      <ul className="mt-5 flex flex-wrap gap-3 text-xl">
        {MOODS.map((m) => (
          <li key={m.key}>
            <Link
              href={`/nasilsin#${m.key}`}
              className="inline-block rounded-full border-2 border-murekkep/20 px-5 py-2 transition-colors hover:border-safran hover:bg-safran-acik"
            >
              {m.label}
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-xl">
        <Link href="/nefes" className="bag">
          Önce göl kenarında iki dakika soluklan
        </Link>
      </p>
    </section>
  );
}
