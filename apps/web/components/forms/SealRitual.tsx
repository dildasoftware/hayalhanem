'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useAnimate, useReducedMotion } from 'framer-motion';
import { formatDate } from '../../lib/date';
import { useNow } from '../../hooks/useNow';
import Landscape from '../scene/Landscape';
import Stars from '../scene/Stars';
import Weather from '../scene/Weather';
import WaxSeal from '../scene/WaxSeal';

/** Mektup katlanır, mühürlenir, evin üstünden göğe çıkıp yıldız olur. */
export default function SealRitual({
  title,
  returnsAt,
}: {
  title: string;
  returnsAt: string;
}) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const reduced = useReducedMotion();
  const now = useNow();
  const [done, setDone] = useState(false);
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
      animate(
        '[data-yildiz]',
        { scale: [0, 1.5, 1], opacity: 1 },
        { duration: reduced ? 0 : 0.7 },
      );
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
      className="gece fixed inset-0 z-50 overflow-hidden bg-gradient-to-b from-gece to-[#2F4FBE] text-white"
    >
      <Stars />
      <Landscape season={now?.season} className="h-[42svh] md:h-[52svh]" />
      {now && <Weather season={now.season} />}

      <svg
        data-yildiz
        viewBox="-40 -40 80 80"
        aria-hidden="true"
        className="absolute left-1/2 top-[13svh] -ml-14 h-28 w-28 opacity-0"
      >
        <circle r="38" fill="#F6B93B" opacity=".14" />
        <circle r="22" fill="#F6B93B" opacity=".3" />
        <path d="M0-28L5-5L28 0L5 5L0 28L-5 5L-28 0L-5-5Z" fill="#FFF3D0" />
      </svg>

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
        <div className="sayfa relative pt-[31svh] text-center">
          <h1
            ref={heading}
            tabIndex={-1}
            className="mx-auto max-w-[18ch] text-baslik focus:outline-none"
          >
            “{title}” artık gökte
          </h1>
          <p className="mt-3 text-xl">{formatDate(returnsAt)} günü sana dönecek.</p>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold hover:bg-lal-koyu"
          >
            Göğüne bak
          </Link>
        </div>
      )}
    </div>
  );
}
