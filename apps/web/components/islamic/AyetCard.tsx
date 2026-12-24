import type { Inspiration } from '@hayalhanem/shared';

/** Tek ayet, hadis ya da dua. Arapça metin ayrı satırda ve kendi yazı tipiyle. */
export default function AyetCard({
  inspiration,
}: {
  inspiration: Pick<Inspiration, 'text' | 'arabic_text' | 'source'>;
}) {
  return (
    <figure>
      <blockquote>
        {inspiration.arabic_text && (
          <p
            lang="ar"
            dir="rtl"
            className="font-arapca text-4xl leading-[2] md:text-6xl md:leading-[1.9]"
          >
            {inspiration.arabic_text}
          </p>
        )}
        <p className="mt-8 max-w-3xl text-2xl md:text-3xl">{inspiration.text}</p>
      </blockquote>
      <figcaption className="mt-4 text-xl text-white/85">{inspiration.source}</figcaption>
    </figure>
  );
}
