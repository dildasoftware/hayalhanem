import Link from 'next/link';

const STEPS = [
  {
    href: '/hayal-yaz',
    title: 'Bir hayal yaz',
    text: 'Gelecekteki sana mektup yaz, mühürle. Zamanı gelince sana döner, bahçende de bir ağacı büyür.',
  },
  {
    href: '/gunluk',
    title: 'Küçük bir niyet ekle',
    text: 'Her gün, her cuma ya da kandillerde hatırlamak istediğin bir şey. Altına bir cümle yazman yeter.',
  },
  {
    href: '/hane',
    title: 'Sevdiklerini haneye çağır',
    text: 'Bağlantıyla davet et. Yalnızca paylaştığın hayaller görünür, gerisi sende kalır.',
  },
];

/** Defteri boş olan yeni kullanıcıya nereden başlayacağını gösterir. */
export default function FirstSteps() {
  return (
    <section aria-labelledby="start-heading">
      <h2 id="start-heading" className="text-baslik">
        Nereden başlasam?
      </h2>
      <ul className="mt-6 grid gap-8 md:grid-cols-3">
        {STEPS.map((s) => (
          <li key={s.href}>
            <Link href={s.href} className="bag text-2xl font-bold">
              {s.title}
            </Link>
            <p className="mt-2 text-xl">{s.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
