'use client';

import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';

/** Ayet, kaydırdıkça hattatın elinden çıkar gibi sağdan sola yazılır; meali ardından gelir. */
export default function Verse() {
  const box = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: box,
    offset: ['start 0.8', 'center 0.55'],
  });
  const ink = useTransform(scrollYProgress, [0, 0.75], [0, 115]);
  const mask = useMotionTemplate`linear-gradient(to left, #000 calc(${ink}% - 15%), transparent ${ink}%)`;
  const meaning = useTransform(scrollYProgress, [0.6, 1], [0, 1]);

  return (
    <figure ref={box} className="sayfa py-24 md:py-32">
      <blockquote>
        <motion.p
          lang="ar"
          dir="rtl"
          style={reduced ? undefined : { maskImage: mask, WebkitMaskImage: mask }}
          className="font-arapca text-4xl leading-[2] md:text-6xl md:leading-[2]"
        >
          وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ
        </motion.p>
        <motion.p
          style={reduced ? undefined : { opacity: meaning }}
          className="mt-8 max-w-2xl text-2xl md:text-3xl"
        >
          Kullarım sana beni sorduğunda, şüphesiz ben çok yakınım.
        </motion.p>
      </blockquote>
      <motion.figcaption
        style={reduced ? undefined : { opacity: meaning }}
        className="mt-4 text-xl"
      >
        Bakara Suresi, 186
      </motion.figcaption>
    </figure>
  );
}
