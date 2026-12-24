'use client';

import { useId, useRef, type RefObject } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/** İznik çinisi kuşağı: beyaz sırlı zemin, kobalt, turkuaz ve mercan kırmızısı. */
export default function CiniBand({ className = '' }: { className?: string }) {
  const id = useId();
  const band = useRef<SVGSVGElement>(null);
  const reduced = useReducedMotion();
  // Karolar, sayfa kaydıkça duvar boyunca yürür
  const { scrollYProgress } = useScroll({
    // framer yalnızca konumu okur; SVG de olur
    target: band as unknown as RefObject<HTMLElement>,
    offset: ['start end', 'end start'],
  });
  const x = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-168, 168]);
  return (
    <svg
      ref={band}
      aria-hidden="true"
      className={`block h-20 w-full md:h-28 ${className}`}
    >
      <defs>
        <pattern id={id} width="112" height="112" patternUnits="userSpaceOnUse">
          <path d="M0 0H112V112H0Z" fill="#F7FAFF" />
          <path d="M0 0H112V9H0ZM0 103H112V112H0Z" fill="#1D3489" />
          <path d="M0 11H112V14H0ZM0 98H112V101H0Z" fill="#1FA3A0" />
          {/* Hançer yapraklar */}
          <path
            d="M56 92C30 90 14 72 18 46C26 54 30 60 34 66C32 54 34 44 40 36C42 56 46 76 56 92Z"
            fill="#1FA3A0"
          />
          <path
            d="M56 92C82 90 98 72 94 46C86 54 82 60 78 66C80 54 78 44 72 36C70 56 66 76 56 92Z"
            fill="#1FA3A0"
          />
          <path
            d="M55 92C38 84 26 70 21 54M57 92C74 84 86 70 91 54"
            stroke="#1D3489"
            strokeWidth="1.5"
            fill="none"
          />
          {/* Lale */}
          <path d="M56 92V58" stroke="#1D3489" strokeWidth="3" />
          <path
            d="M56 62C40 60 40 38 46 22C50 32 53 34 56 18C59 34 62 32 66 22C72 38 72 60 56 62Z"
            fill="#C21F3A"
            stroke="#1D3489"
            strokeWidth="2"
          />
          <path d="M56 56C51 50 51 40 56 32C61 40 61 50 56 56Z" fill="#F7FAFF" />
          {/* Karolar arasında yarım karanfil */}
          <g fill="#2B49B0">
            <path d="M0 34L10 26L8 38L18 38L9 46L16 54L4 52L0 62Z" />
            <path d="M112 34L102 26L104 38L94 38L103 46L96 54L108 52L112 62Z" />
          </g>
          <path d="M0 42A6 6 0 0 1 0 54ZM112 42A6 6 0 0 0 112 54Z" fill="#C21F3A" />
          <path
            d="M0 62C8 72 8 84 0 94M112 62C104 72 104 84 112 94"
            stroke="#1FA3A0"
            strokeWidth="3"
            fill="none"
          />
        </pattern>
      </defs>
      <svg
        viewBox="0 0 112 112"
        preserveAspectRatio="xMidYMid"
        overflow="visible"
        width="100%"
        height="100%"
      >
        <motion.rect
          style={{ x }}
          x="-2240"
          width="4592"
          height="112"
          fill={`url(#${id})`}
        />
      </svg>
    </svg>
  );
}
