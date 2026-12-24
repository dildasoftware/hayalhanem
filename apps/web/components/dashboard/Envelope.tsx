'use client';

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { formatDate } from '../../lib/date';
import WaxSeal from '../scene/WaxSeal';

/** Mühürlü zarf. Mühür kırılınca kapağı açılır ve mektup dışarı çıkar. */
export default function Envelope({
  sealed,
  returnsAt,
  content,
}: {
  sealed: boolean;
  returnsAt: string | null;
  content: string;
}) {
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<'sealed' | 'breaking' | 'open'>(
    sealed ? 'sealed' : 'open',
  );

  const breakSeal = () => {
    setStage('breaking');
    setTimeout(() => setStage('open'), reduced ? 0 : 1300);
  };

  return (
    <div className="mt-10">
      <AnimatePresence mode="wait" initial={false}>
        {stage === 'open' ? (
          <motion.div
            key="mektup"
            initial={reduced ? false : { clipPath: 'inset(45% 0 45% 0)', y: 30 }}
            animate={{ clipPath: 'inset(0% 0 0% 0)', y: 0 }}
            transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
            className="bg-kagit px-7 py-10 text-murekkep md:px-14 md:py-14"
          >
            <h2 className="sr-only">Mektubun</h2>
            <p className="satirli whitespace-pre-wrap break-words text-xl md:text-2xl">
              {content}
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="zarf"
            exit={reduced ? undefined : { y: 60, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto max-w-xl"
          >
            <div className="relative aspect-[8/5] [perspective:1200px]">
              <div className="absolute inset-0 bg-[#DCE5F6]" />
              <svg
                viewBox="0 0 800 500"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path d="M0 0L400 290L0 500Z" fill="#EEF3FC" />
                <path d="M800 0L400 290L800 500Z" fill="#EEF3FC" />
                <path d="M0 500L400 220L800 500Z" fill="#FBFCFF" />
              </svg>
              <motion.svg
                viewBox="0 0 800 500"
                className="absolute inset-0 h-full w-full origin-top"
                aria-hidden="true"
                animate={{ rotateX: stage === 'breaking' && !reduced ? 178 : 0 }}
                transition={{ duration: 0.7, delay: 0.5, ease: 'easeInOut' }}
              >
                <path d="M0 0H800L400 300Z" fill="#CBD8F0" />
              </motion.svg>
              <button
                onClick={breakSeal}
                disabled={stage !== 'sealed'}
                aria-label="Mührü kır ve mektubu oku"
                className={`absolute left-1/2 top-[56%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full transition-opacity duration-500 md:h-32 md:w-32 ${stage === 'breaking' ? 'opacity-0 delay-500' : 'hover:scale-105'}`}
              >
                <WaxSeal broken={stage === 'breaking'} className="h-full w-full" />
              </button>
            </div>
            <p className="mt-5 text-center text-xl">
              {returnsAt && `${formatDate(returnsAt)} günü sana dönecek. `}
              Beklemek istemezsen mührü kırıp şimdi okuyabilirsin.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
