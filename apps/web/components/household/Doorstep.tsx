import type { ReactNode } from 'react';
import World from '../world/World';

/** Hanenin kapısı: hane kurma ve davetle katılma aynı eşikte olur. */
export default function Doorstep({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="gece relative min-h-svh overflow-hidden bg-gece text-white">
      <World view="kapi" />
      <div className="ortu pointer-events-none absolute inset-0 bg-gece/60 md:bg-transparent md:bg-gradient-to-r md:from-gece/90 md:via-gece/60 md:to-transparent" />
      <div className="sayfa relative pb-16 pt-28">
        <div className="max-w-lg space-y-6 text-xl">
          <h1 className="break-words text-baslik">{title}</h1>
          {children}
        </div>
      </div>
    </section>
  );
}
