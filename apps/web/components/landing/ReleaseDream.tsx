'use client';

import { useState, type RefObject } from 'react';
import Link from 'next/link';
import { saveDraftTitle } from '../../lib/draft';
import type { WorldHandle } from '../world/World';

/** Bırakılan hayalin sahnedeki yeri; yolculuk boyunca aynı noktada kalır */
export const STAR_AT = { x: 0.43, y: 0.13 };

/**
 * Ziyaretçi hayalini yazar; hayal bir ışık olup evin penceresinden çıkar ve göğe yerleşir.
 * Yazdığı metin yazma sayfasında hazır bekler.
 */
export default function ReleaseDream({
  world,
  onRelease,
}: {
  world: RefObject<WorldHandle>;
  onRelease: () => void;
}) {
  const [title, setTitle] = useState('');
  const [flying, setFlying] = useState(false);
  const [released, setReleased] = useState<string | null>(null);

  const release = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = title.trim();
    if (!text || flying) return;
    saveDraftTitle(text);
    setFlying(true);
    onRelease();
    await world.current?.release(STAR_AT.x, STAR_AT.y);
    setReleased(text);
  };

  return (
    <>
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
              disabled={!title.trim() || flying}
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
