import type { ReactNode } from 'react';

/** Bilgi ve yasal sayfaların ortak iskeleti. */
export default function InfoPage({
  title,
  intro,
  draft = false,
  children,
}: {
  title: string;
  intro?: string;
  /** Hukuki onay bekleyen metinlerde görünür uyarı */
  draft?: boolean;
  children: ReactNode;
}) {
  return (
    <article className="container mx-auto max-w-3xl px-4 text-lg leading-relaxed text-surface/85 [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-surface [&_li]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4">
      <h1 className="mb-4 text-4xl font-bold text-surface">{title}</h1>
      {intro && <p className="text-xl text-surface/75">{intro}</p>}
      {draft && (
        <p className="rounded-xl border border-accent/40 bg-accent/10 p-4 text-accent-200">
          Taslak metin. Yayından önce bir hukukçunun gözden geçirmesi gerekir.
        </p>
      )}
      {children}
    </article>
  );
}
