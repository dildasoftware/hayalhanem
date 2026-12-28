'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { todayIstanbul } from '../../lib/date';
import { phaseOf } from '../../lib/moon';
import { monthAfter, seasonOf, type Hour } from '../../lib/seasons';
import SoundToggle from '../world/SoundToggle';
import World, { type SkyLight, type WorldHandle } from '../world/World';
import ReleaseDream, { STAR_AT } from './ReleaseDream';

const STOPS = [
  {
    months: 1,
    when: 'Bir ay sonra',
    text: 'İlk mektubun gelir, ilk adımını atarsın. Evin yanındaki fidan ilk dallarını verir.',
  },
  {
    months: 3,
    when: 'Üç ay sonra',
    text: 'Mevsim döner. Tamamladığın her adımda hayalinin ağacı biraz daha büyür.',
  },
  {
    months: 6,
    when: 'Altı ay sonra',
    text: 'Ne yazdığını belki unuttun. Ağacın unutmadı, yerinde büyüyor.',
  },
  {
    months: 12,
    when: 'Bir yıl sonra',
    text: 'Hayalin gerçekleşince ağacın çiçek açar. Geçen yılki sen, bugünkü sana seslenir.',
  },
];
/** Durakların kaydırma ilerlemesindeki merkezleri */
const CENTERS = [0.27, 0.46, 0.65, 0.84];
/** Yolculuk boyunca bir gün de geçer: akşam, gece, gündüz ve hayalin açtığı seher */
const HOURS: Hour[] = ['aksam', 'gece', 'gunduz', 'seher'];
/** Bu noktadan sonra gökte bir hayal ışığı durur */
const DREAM_FROM = 0.12;

function Stop({
  progress,
  center,
  last,
  month,
  when,
  text,
}: {
  progress: MotionValue<number>;
  center: number;
  last: boolean;
  month: string;
  when: string;
  text: string;
}) {
  const range = [center - 0.09, center - 0.05, center + 0.05, center + 0.09];
  const opacity = useTransform(progress, range, [0, 1, 1, last ? 1 : 0]);
  const y = useTransform(progress, range, [40, 0, 0, last ? 0 : -40]);
  return (
    <motion.li style={{ opacity, y }} className="absolute inset-x-0 top-[17svh]">
      <div className="sayfa">
        <h2 className="text-dev capitalize">{month}</h2>
        <p className="mt-3 text-2xl text-safran-acik">{when}</p>
        <p className="mt-2 max-w-md text-xl md:text-2xl">{text}</p>
      </div>
    </motion.li>
  );
}

/**
 * Ana sayfanın sahnesi. Kaydırdıkça bir yıl geçer: kamera gölün üstünde ilerler, yıldızlar
 * döner, ay evrelerini tamamlar, mevsimler ziyaretçinin gerçek takvimine göre değişir.
 * İlk kare ziyaretçinin gerçek saatindedir.
 */
export default function NightJourney() {
  const track = useRef<HTMLElement>(null);
  const world = useRef<WorldHandle>(null);
  const reduced = useReducedMotion();
  const [base, setBase] = useState<Date>(() => new Date(2026, 11, 1));
  const startPhase = useRef(0.15);
  useEffect(() => {
    setBase(new Date());
    startPhase.current = phaseOf(todayIstanbul());
  }, []);
  const months = STOPS.map((s) => monthAfter(base, s.months));

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
  });
  const [stop, setStop] = useState(-1);
  const [released, setReleased] = useState(false);
  const [away, setAway] = useState(false);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    if (reduced) return;
    world.current?.setProgress(p);
    const elapsed = Math.min(Math.max(0, (p - 0.14) / 0.7), 1) * 12;
    world.current?.setPhase((startPhase.current + elapsed) % 1);
    setStop(CENTERS.findLastIndex((c) => p > c - 0.095));
    setAway(p > DREAM_FROM);
  });

  const lights = useMemo<SkyLight[]>(
    () => (away && !released ? [{ id: 'hayal', ...STAR_AT, bright: true }] : []),
    [away, released],
  );
  const heroOpacity = useTransform(scrollYProgress, [0.06, 0.15], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -60]);
  const heroVisibility = useTransform(heroOpacity, (o) =>
    o === 0 ? 'hidden' : 'visible',
  );
  const season = seasonOf(stop < 0 ? base.getMonth() : months[stop].index);

  return (
    <section
      ref={track}
      className={`gece relative bg-gece text-white ${reduced ? '' : 'h-[560svh]'}`}
    >
      <div
        className={`relative overflow-hidden ${reduced ? 'min-h-svh' : 'sticky top-0 h-svh min-h-[600px]'}`}
      >
        <World
          ref={world}
          view="yolculuk"
          // Kapıda ziyaretçinin kendi saati; hayal bırakılınca ışığı görünsün diye akşam iner
          hour={stop < 0 ? (released ? 'aksam' : undefined) : HOURS[stop]}
          season={season}
          lights={lights}
        />
        <div className="perde pointer-events-none absolute inset-0" />
        <SoundToggle season={season} />

        <motion.div
          style={
            reduced
              ? undefined
              : { opacity: heroOpacity, y: heroY, visibility: heroVisibility }
          }
          className="relative z-10 pt-[13svh] md:pt-[17svh]"
        >
          <div className="sayfa">
            <h1 className="max-w-[11ch] text-dev">Hayalini göğe bırak</h1>
            <p className="mb-8 mt-5 max-w-md text-xl md:text-2xl">
              Bugün yaz ve mühürle. Zamanı gelince, bugünkü halinden bir mektup olarak
              sana dönsün.
            </p>
            <ReleaseDream world={world} onRelease={() => setReleased(true)} />
          </div>
        </motion.div>

        {!reduced && (
          <ol className="pointer-events-none">
            {STOPS.map((s, i) => (
              <Stop
                key={s.months}
                progress={scrollYProgress}
                center={CENTERS[i]}
                last={i === STOPS.length - 1}
                month={months[i].name}
                when={s.when}
                text={s.text}
              />
            ))}
          </ol>
        )}
      </div>

      {reduced && (
        <ol className="sayfa grid gap-10 py-20 md:grid-cols-2">
          {STOPS.map((s, i) => (
            <li key={s.months}>
              <h2 className="text-baslik capitalize">{months[i].name}</h2>
              <p className="text-xl text-safran-acik">{s.when}</p>
              <p className="mt-2 max-w-md text-xl">{s.text}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
