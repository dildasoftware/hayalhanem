'use client';

import { useEffect, useRef, useState } from 'react';
import type { Season } from '../../lib/seasons';
import { createAmbience } from './ambience';

/** Doğa sesi kendiliğinden başlamaz; ziyaretçi isterse açar. */
export default function SoundToggle({ season }: { season: Season }) {
  const [on, setOn] = useState(false);
  const sound = useRef<{ ctx: AudioContext; out: GainNode } | null>(null);
  useEffect(() => () => void sound.current?.ctx.close(), []);

  const toggle = () => {
    if (!sound.current) {
      const ctx = new AudioContext();
      sound.current = { ctx, out: createAmbience(ctx, season === 'yaz') };
    }
    const { ctx, out } = sound.current;
    void ctx.resume();
    out.gain.setTargetAtTime(on ? 0 : 0.9, ctx.currentTime, 0.6);
    setOn(!on);
  };

  return (
    <button
      onClick={toggle}
      aria-pressed={on}
      className="absolute bottom-5 right-5 z-20 flex items-center gap-2 rounded-md bg-gece/60 px-4 py-2 text-white backdrop-blur-sm transition-colors hover:bg-gece/80 md:right-8"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path d="M3 9v6h4l5 4V5L7 9Z" fill="currentColor" />
        <path
          d={
            on
              ? 'M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12'
              : 'M16 9.5l5 5M21 9.5l-5 5'
          }
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      {on ? 'Sesi kapat' : 'Gölün sesini aç'}
    </button>
  );
}
