'use client';

import { motion } from 'framer-motion';

/**
 * Loading animation drawing Kufi calligraphy
 */
export default function KufiLoader({ className = "w-16 h-16" }: { className?: string }) {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => {
      const delay = 1 + i * 0.5;
      return {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay, type: "spring", duration: 1.5, bounce: 0 },
          opacity: { delay, duration: 0.01 }
        }
      };
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center gap-4 ${className}`}>
      <motion.svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full text-accent"
      >
        <motion.rect
          width="80"
          height="80"
          x="10"
          y="10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="square"
          custom={0}
          variants={draw}
          initial="hidden"
          animate="visible"
          className="opacity-20"
        />
        {/* Abstract Kufi 'Allah' representation */}
        <motion.path
          d="M70 20 L70 80 L60 80 L60 40 L50 40 L50 80 L40 80 L40 40 L30 40 L30 80 L20 80 L20 50"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinejoin="miter"
          strokeLinecap="square"
          custom={1}
          variants={draw}
          initial="hidden"
          animate="visible"
        />
        <motion.path
          d="M80 30 L75 35"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="square"
          custom={2}
          variants={draw}
          initial="hidden"
          animate="visible"
        />
      </motion.svg>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="text-surface/70 font-playfair text-sm tracking-widest uppercase"
      >
        Yükleniyor
      </motion.p>
    </div>
  );
}
