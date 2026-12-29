'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { useNow } from '../../hooks/useNow';
import World from '../world/World';
import { createAmbience } from '../world/ambience';

/** Dakikada altı nefes: 4 saniye al, 6 saniye ver. Nefes tutma bilerek yok. */
const READY = 4;
const IN = 4;
const OUT = 6;
const BREATHS = 12;
const TOTAL = READY + BREATHS * (IN + OUT);

type Step = 'bekle' | 'hazir' | 'al' | 'ver' | 'bitti';
const WORDS: Record<Step, string> = {
  bekle: '',
  hazir: 'Rahatça otur',
  al: 'Nefes al',
  ver: 'Yavaşça ver',
  bitti: '',
};

function stepAt(seconds: number): Step {
  if (seconds < READY) return 'hazir';
  if (seconds >= TOTAL) return 'bitti';
  return (seconds - READY) % (IN + OUT) < IN ? 'al' : 'ver';
}

/** Göl kenarında iki dakika: halka büyürken nefes al, küçülürken ver. */
export default function Breathing() {
  const [step, setStep] = useState<Step>('bekle');
  const [left, setLeft] = useState(BREATHS);
  const reduced = useReducedMotion();
  const now = useNow();
  const sound = useRef<{ ctx: AudioContext; out: GainNode } | null>(null);
  const start = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const running = step !== 'bekle' && step !== 'bitti';

  const hush = () => {
    const s = sound.current;
    if (!s) return;
    sound.current = null;
    s.out.gain.setTargetAtTime(0, s.ctx.currentTime, 0.8);
    setTimeout(() => void s.ctx.close(), 4000);
  };
  useEffect(() => hush, []);

  const begin = (withSound: boolean) => {
    if (withSound) {
      const ctx = new AudioContext();
      sound.current = { ctx, out: createAmbience(ctx, now?.season === 'yaz') };
      void ctx.resume();
    }
    start.current = performance.now();
    setLeft(BREATHS);
    setStep('hazir');
  };
  const stop = () => {
    hush();
    setStep('bekle');
  };

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      const t = (performance.now() - start.current) / 1000;
      setStep(stepAt(t));
      setLeft(BREATHS - Math.floor(Math.max(0, t - READY) / (IN + OUT)));
    }, 100);
    // Ekran iki dakika boyunca kararmasın; desteklenmiyorsa sorun değil
    let lock: WakeLockSentinel | undefined;
    let over = false;
    navigator.wakeLock
      ?.request('screen')
      .then((l) => (over ? void l.release() : (lock = l)))
      .catch(() => undefined);
    return () => {
      over = true;
      clearInterval(timer);
      void lock?.release();
    };
  }, [running]);

  useEffect(() => {
    // Su da nefesle birlikte yükselip alçalır
    const s = sound.current;
    if (step === 'bitti') {
      hush();
      heading.current?.focus();
    } else
      s?.out.gain.setTargetAtTime(
        step === 'al' ? 1 : 0.55,
        s.ctx.currentTime,
        step === 'hazir' ? 1 : 2,
      );
  }, [step]);

  const wide = step === 'al';
  return (
    <section className="gece relative min-h-svh overflow-hidden bg-gece text-white">
      <World view="gok" />
      <div
        className={`pointer-events-none absolute inset-0 bg-gece transition-opacity duration-[2000ms] ${running ? 'opacity-70' : 'opacity-60'}`}
      />
      <div className="sayfa relative flex min-h-svh flex-col items-center justify-center py-28 text-center text-xl">
        {step === 'bekle' && (
          <div className="max-w-xl">
            <h1 className="text-baslik">Göl kenarında iki dakika</h1>
            <p className="mt-4">
              Halka büyürken nefes al, küçülürken yavaşça ver. Sayman gerekmez.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
              <button
                onClick={() => begin(true)}
                className="rounded-md bg-lal px-6 py-3 font-bold hover:bg-lal-koyu"
              >
                Suyun sesiyle başla
              </button>
              <button onClick={() => begin(false)} className="bag">
                Sessiz başla
              </button>
            </div>
            <p className="mt-8 text-lg text-white/90">
              Başın dönerse bırak, kendi hâlinde nefes al.
            </p>
          </div>
        )}

        {running && (
          <>
            <h1 className="sr-only">Göl kenarında iki dakika</h1>
            <div className="relative grid h-72 w-72 place-items-center md:h-80 md:w-80">
              <span
                aria-hidden="true"
                style={{
                  transform: `scale(${reduced ? 0.85 : wide ? 1 : 0.5})`,
                  transitionDuration: `${step === 'al' ? IN : step === 'ver' ? OUT : 1}s`,
                }}
                className={`absolute inset-0 rounded-full border-2 border-safran-acik bg-safran/20 shadow-[0_0_90px_rgba(246,185,59,0.45)] ease-in-out ${reduced ? '' : 'transition-transform'}`}
              />
              <p
                role="status"
                className="relative font-display text-4xl [text-shadow:0_1px_12px_rgba(13,21,70,0.9)]"
              >
                {WORDS[step]}
              </p>
            </div>
            <p className="mt-8" aria-hidden="true">
              {left === 1 ? 'Son nefes' : `${left} nefes kaldı`}
            </p>
            <button
              onClick={stop}
              className="mt-4 rounded-md bg-gece px-5 py-2 hover:bg-murekkep"
            >
              Bitir
            </button>
          </>
        )}

        {step === 'bitti' && (
          <div className="max-w-xl">
            <h1 ref={heading} tabIndex={-1} className="text-baslik focus:outline-none">
              Göl hâlâ burada
            </h1>
            <p className="mt-4">Ne zaman istersen iki dakikalığına uğra.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
              <Link
                href="/nasilsin"
                className="rounded-md bg-lal px-6 py-3 font-bold hover:bg-lal-koyu"
              >
                İçinden geçeni yaz
              </Link>
              <button onClick={() => setStep('bekle')} className="bag">
                Bir daha
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
