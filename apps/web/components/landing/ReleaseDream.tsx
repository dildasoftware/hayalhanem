'use client';

import { useRef, useState, type RefObject } from 'react';
import Link from 'next/link';
import { animate, useReducedMotion } from 'framer-motion';
import { saveDraftTitle } from '../../lib/draft';

/** Bırakılan hayalin sahnedeki yeri; yolculuk boyunca aynı noktada kalır */
export const STAR_AT = { x: 0.52, y: 0.14 };

/**
 * Ziyaretçi hayalini yazar; hayal evin penceresinden çıkıp göğe yerleşir.
 * Yazdığı metin yazma sayfasında hazır bekler.
 */
export default function ReleaseDream({ scene }: { scene: RefObject<HTMLElement> }) {
  const [title, setTitle] = useState('');
  const [released, setReleased] = useState<string | null>(null);
  const star = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  const release = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = title.trim();
    if (!text) return;
    saveDraftTitle(text);

    const target = scene.current;
    const dot = star.current;
    const lamp = target?.querySelector('[data-pencere]')?.getBoundingClientRect();
    if (target && dot && lamp) {
      const box = target.getBoundingClientRect();
      const from = {
        x: lamp.x + lamp.width / 2 - box.x,
        y: lamp.y + lamp.height / 2 - box.y,
      };
      const to = { x: box.width * STAR_AT.x, y: box.height * STAR_AT.y };
      dot.style.visibility = 'visible';
      await animate(0, 1, {
        duration: reduced ? 0 : 2.4,
        ease: [0.3, 0, 0.2, 1],
        onUpdate: (t) => {
          // Dumanın salınımı gibi: yükselirken genliği azalan bir kavis
          const sway = Math.sin(t * Math.PI * 2.2) * (1 - t) * 46;
          dot.style.transform = `translate(${from.x + (to.x - from.x) * t + sway}px, ${from.y + (to.y - from.y) * t}px) scale(${0.5 + t * 0.9})`;
        },
      });
    }
    setReleased(text);
  };

  return (
    <>
      <div
        ref={star}
        aria-hidden="true"
        className="pointer-events-none invisible absolute left-0 top-0 z-10"
      >
        <span className="absolute -left-8 -top-8 h-16 w-16 rounded-full bg-safran/25" />
        <span className="absolute -left-4 -top-4 h-8 w-8 rounded-full bg-safran/50" />
        <svg viewBox="-12 -12 24 24" className="absolute -left-4 -top-4 h-8 w-8">
          <path
            d="M0-12L2.6-2.6L12 0L2.6 2.6L0 12L-2.6 2.6L-12 0L-2.6-2.6Z"
            fill="#FFF3D0"
          />
        </svg>
      </div>

      {released ? (
        <div role="status" className="max-w-md">
          <p className="text-xl">
            “{released}” artık gökte. Onu gelecekteki sana ulaştırmak için mektubunu yaz.
          </p>
          <Link
            href="/hayal-yaz"
            className="mt-4 inline-block rounded-md bg-lal px-6 py-3 text-xl font-bold text-white transition-colors hover:bg-lal-koyu"
          >
            Mektubunu yaz
          </Link>
        </div>
      ) : (
        <form onSubmit={release} className="max-w-md">
          <label htmlFor="hayal" className="mb-2 block text-xl">
            Bugün neyin hayalini kuruyorsun?
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="hayal"
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Annemi umreye götürmek"
              className="min-w-0 flex-1 rounded-md border-0 bg-kagit px-4 py-3 text-xl text-murekkep placeholder:text-murekkep/50"
            />
            <button
              type="submit"
              disabled={!title.trim()}
              className="rounded-md bg-lal px-6 py-3 text-xl font-bold text-white transition-colors enabled:hover:bg-lal-koyu"
            >
              Göğe bırak
            </button>
          </div>
        </form>
      )}
    </>
  );
}
