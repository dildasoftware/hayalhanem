'use client';

import { useMemo } from 'react';
import type { Dream } from '@hayalhanem/shared';
import Garden from '../world/Garden';

/** Kullanıcının bahçesi: her hayal bir ağaç, boyu tamamladığı adımlar kadar. */
export default function DreamGarden({
  active,
  fulfilled,
}: {
  active: Dream[];
  fulfilled: Dream[];
}) {
  const items = useMemo(
    () =>
      [...active, ...fulfilled].map((d) => ({
        id: d.id,
        title: d.title,
        done: d.steps_done,
        fulfilled: d.status === 'fulfilled',
        created_at: d.created_at,
      })),
    [active, fulfilled],
  );
  return <Garden items={items} label="Bahçendeki hayaller" />;
}
