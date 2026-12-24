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
    <article className="mx-auto max-w-3xl px-5 pb-24 pt-32 text-xl leading-relaxed [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-ara [&_li]:mb-2 [&_p]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_a]:text-cini [&_a]:underline [&_a]:underline-offset-4">
      <h1 className="mb-4 text-baslik text-murekkep">{title}</h1>
      {intro && <p className="text-xl text-murekkep/80">{intro}</p>}
      {draft && (
        <p className="border-l-4 border-safran bg-safran/20 px-4 py-3">
          Taslak metin. Yayından önce bir hukukçunun gözden geçirmesi gerekir.
        </p>
      )}
      {children}
    </article>
  );
}
