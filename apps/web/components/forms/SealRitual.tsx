'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useAnimate, useReducedMotion } from 'framer-motion';
import { formatDate } from '../../lib/date';
import World from '../world/World';
import WaxSeal from '../scene/WaxSeal';
import PushToggle from '../pwa/PushToggle';

/** Mektup katlanır, mühürlenir, göğe çıkar; ışığı bahçeye düşer ve hayalin filizi çıkar. */
export default function SealRitual({
  id,
  title,
  returnsAt,
}: {
  id: string;
  title: string;
  returnsAt: string;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  const trees = useMemo(
    () => (done ? [{ id, done: 0, fulfilled: false }] : undefined),
    [done, id],
  );
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!reduced) {
        await animate(
          '[data-alt]',
          { rotateX: [0, 178] },
          { duration: 0.7, ease: 'easeInOut' },
        );
        await animate(
          '[data-ust]',
          { rotateX: [0, -178] },
          { duration: 0.7, ease: 'easeInOut' },
        );
        await animate(
          '[data-muhur]',
          { scale: [2.4, 0.92, 1], opacity: [0, 1, 1] },
          { duration: 0.45, times: [0, 0.7, 1], ease: 'easeIn' },
        );
        await animate('[data-mektup]', { y: [0, 14, 0] }, { duration: 0.35 });
        await animate(
          '[data-mektup]',
          { y: '-46svh', x: ['0vw', '5vw', '-3vw', '0vw'], scale: [1, 0.7, 0.25, 0.04] },
          { duration: 1.9, delay: 0.25, ease: [0.4, 0, 0.3, 1] },
        );
      }
      if (cancelled) return;
      animate('[data-mektup]', { opacity: 0 }, { duration: 0 });
      setDone(true);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [animate, reduced]);

  useEffect(() => {
    if (done) heading.current?.focus();
  }, [done]);

  const sheet = 'absolute left-0 h-[86px] w-full bg-kagit';
  return (
    <div
      ref={scope}
      className="gece fixed inset-0 z-50 overflow-hidden bg-gece text-white"
    >
      <World
        view={done ? 'fidan' : 'gok'}
        hour="gece"
        trees={trees}
        focus={done ? id : undefined}
        className="z-0"
      />
      <div className="perde pointer-events-none absolute inset-0" />

      <div
        data-mektup
        className="absolute left-1/2 top-[60svh] -ml-36 -mt-[43px] h-[86px] w-72 [perspective:900px]"
      >
        <div
          data-alt
          className={`${sheet} top-full origin-top [transform-style:preserve-3d]`}
        >
          <span className="absolute inset-x-6 top-6 h-px bg-murekkep/25" />
          <span className="absolute inset-x-6 top-12 h-px bg-murekkep/25" />
        </div>
        <div className={`${sheet} top-0 shadow-[0_10px_30px_rgb(13_21_70/0.45)]`} />
        <div data-ust className={`${sheet} bottom-full origin-bottom`}>
          <span className="absolute inset-x-6 bottom-6 h-px bg-murekkep/25" />
          <span className="absolute inset-x-6 bottom-12 h-px bg-murekkep/25" />
        </div>
        <span
          data-muhur
          className="absolute left-1/2 top-1/2 -ml-10 -mt-10 block h-20 w-20 opacity-0"
        >
          <WaxSeal className="h-full w-full" />
        </span>
      </div>

      {done && (
        <div className="sayfa relative pt-[26svh]">
          <h1
            ref={heading}
            tabIndex={-1}
            className="max-w-[14ch] text-baslik focus:outline-none"
          >
            “{title}” filizlendi
          </h1>
          <p className="mt-3 max-w-md text-xl">
            Mektubun {formatDate(returnsAt)} günü sana dönecek. O güne kadar attığın her
            adımda ağacın büyüyecek.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link
              href={`/hayal/${id}`}
              className="inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold hover:bg-lal-koyu"
            >
              İlk adımını yaz
            </Link>
            <Link href="/dashboard" className="bag text-xl">
              Bahçene bak
            </Link>
          </div>
          <PushToggle />
        </div>
      )}
    </div>
  );
}
