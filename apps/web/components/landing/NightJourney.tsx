'use client';

import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { moonPath, phaseOf } from '../../lib/moon';
import { todayIstanbul } from '../../lib/date';
import { monthAfter, SEASON_GROUND, seasonOf, type Season } from '../../lib/seasons';
import Clouds from '../scene/Clouds';
import Landscape, { NIGHT_GROUND, type Ground, type SeasonMix } from '../scene/Landscape';
import { MOON_MARKS } from '../scene/Moon';
import Weather from '../scene/Weather';
import Stars from '../scene/Stars';
import ReleaseDream, { STAR_AT } from './ReleaseDream';

const STOPS = [
  {
    months: 1,
    when: 'Bir ay sonra',
    text: 'İlk mektup gelir. Hayalin yolda mı, gerçekleşti mi? Tek dokunuşla söylersin.',
  },
  {
    months: 3,
    when: 'Üç ay sonra',
    text: 'Mevsim döner. Kendine küçük bir not bırakırsın; yol da hayalin parçası.',
  },
  {
    months: 6,
    when: 'Altı ay sonra',
    text: 'Ne yazdığını belki unuttun. Gökteki yerinde duruyor.',
  },
  {
    months: 12,
    when: 'Bir yıl sonra',
    text: 'On iki ay doğdu, on iki ay battı. Geçen yılki sen, bugünkü sana seslenir.',
  },
];
/** Durakların kaydırma ilerlemesindeki merkezleri */
const CENTERS = [0.27, 0.46, 0.65, 0.84];
const KEYFRAMES = [0, 0.14, ...CENTERS];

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

function Hero({ scene }: { scene: React.RefObject<HTMLElement> }) {
  return (
    <div className="sayfa">
      <h1 className="max-w-[11ch] text-dev">Hayalini göğe bırak</h1>
      <p className="mb-8 mt-5 max-w-md text-xl md:text-2xl">
        Bugün yaz ve mühürle. Zamanı gelince, bugünkü halinden bir mektup olarak sana
        dönsün.
      </p>
      <ReleaseDream scene={scene} />
    </div>
  );
}

/**
 * Ana sayfanın sahnesi. Kaydırdıkça bir yıl geçer: ay evrelerini döner,
 * tepeler ziyaretçinin gerçek takvimindeki mevsimlere bürünür, evin ışığı hiç sönmez.
 */
export default function NightJourney() {
  const track = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [now, setNow] = useState<{ date: Date; phase: number } | null>(null);
  useEffect(() => setNow({ date: new Date(), phase: phaseOf(todayIstanbul()) }), []);

  const { scrollYProgress } = useScroll({
    target: track,
    offset: ['start start', 'end end'],
  });

  const base = now?.date ?? new Date(2026, 11, 1);
  const startPhase = now?.phase ?? 0.15;
  const months = STOPS.map((s) => monthAfter(base, s.months));
  const grounds = [
    NIGHT_GROUND,
    NIGHT_GROUND,
    ...months.map((m) => SEASON_GROUND[seasonOf(m.index)]),
  ];

  const useGround = (key: keyof Ground) =>
    useTransform(
      scrollYProgress,
      KEYFRAMES,
      grounds.map((g) => g[key]),
    );
  const ground = {
    far: useGround('far'),
    mid: useGround('mid'),
    near: useGround('near'),
    tree: useGround('tree'),
  };

  // Her durakta o ayın mevsimi görünür, aradaki kaydırmada biri diğerine karışır
  const seasons = [seasonOf(base.getMonth()), ...months.map((m) => seasonOf(m.index))];
  const useSeason = (s: Season) =>
    useTransform(
      scrollYProgress,
      [0.14, ...CENTERS],
      seasons.map((x): number => (x === s ? 1 : 0)),
    );
  const mix: SeasonMix = {
    kis: useSeason('kis'),
    bahar: useSeason('bahar'),
    yaz: useSeason('yaz'),
    guz: useSeason('guz'),
  };
  const [stop, setStop] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const marks = [0.14, ...CENTERS];
    const nearest = marks.reduce(
      (a, m, i) => (Math.abs(m - p) < Math.abs(marks[a] - p) ? i : a),
      0,
    );
    setStop(nearest);
  });

  // Son durakta seher söker
  const top = useTransform(
    scrollYProgress,
    [0, 0.76, 0.96],
    ['#0D1546', '#0D1546', '#27409C'],
  );
  const bottom = useTransform(
    scrollYProgress,
    [0, 0.76, 0.96],
    ['#2F4FBE', '#2F4FBE', '#F2B1A6'],
  );
  const sky = useMotionTemplate`linear-gradient(${top}, ${bottom} 88%)`;
  const starOpacity = useTransform(scrollYProgress, [0.76, 0.96], [1, 0.25]);

  const moonShape = useTransform(scrollYProgress, (p) => {
    const elapsed = Math.max(0, (p - 0.14) / 0.7) * 12;
    return moonPath((startPhase + Math.min(elapsed, 12)) % 1, 50);
  });
  const moonX = useTransform(scrollYProgress, [0, 1], ['80vw', '68vw']);
  const moonY = useTransform(scrollYProgress, [0, 0.5, 1], ['12svh', '7svh', '15svh']);

  // Mevsimler geçerken yerinde duran tek şey: bırakılan hayal
  const dreamOpacity = useTransform(scrollYProgress, [0.08, 0.16], [0, 1]);
  const heroOpacity = useTransform(scrollYProgress, [0.06, 0.15], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.15], [0, -60]);
  const heroVisibility = useTransform(heroOpacity, (o) =>
    o === 0 ? 'hidden' : 'visible',
  );

  return (
    <section
      ref={track}
      className={`gece relative bg-gece text-white ${reduced ? '' : 'h-[560svh]'}`}
    >
      <motion.div
        ref={scene}
        style={{ backgroundImage: sky }}
        className={`relative overflow-hidden ${reduced ? 'min-h-svh pb-[48svh]' : 'sticky top-0 h-svh min-h-[600px]'}`}
      >
        <motion.div style={{ opacity: starOpacity }} className="absolute inset-0">
          <Stars />
        </motion.div>

        <motion.svg
          viewBox="-52 -52 104 104"
          aria-hidden="true"
          style={{ x: moonX, y: moonY }}
          className="absolute left-0 top-0 h-16 w-16 md:h-28 md:w-28"
        >
          <circle r="50" fill="#1C2A73" opacity=".7" />
          <clipPath id="yolculuk-ayi">
            <motion.path d={moonShape} />
          </clipPath>
          <g clipPath="url(#yolculuk-ayi)">
            <circle r="50" fill="#FFF3D0" />
            <path d={MOON_MARKS} fill="#E9CF97" fillOpacity=".6" />
          </g>
        </motion.svg>

        {!reduced && (
          <motion.svg
            viewBox="-32 -32 64 64"
            aria-hidden="true"
            className="absolute -ml-8 -mt-8 h-16 w-16"
            style={{
              opacity: dreamOpacity,
              left: `${STAR_AT.x * 100}%`,
              top: `${STAR_AT.y * 100}%`,
            }}
          >
            <circle r="32" fill="#F6B93B" opacity=".18" />
            <circle r="16" fill="#F6B93B" opacity=".4" />
            <path
              d="M0-17L3.6-3.6L17 0L3.6 3.6L0 17L-3.6 3.6L-17 0L-3.6-3.6Z"
              fill="#FFF3D0"
            />
          </motion.svg>
        )}

        <Clouds />
        <Landscape ground={ground} mix={mix} className="h-[35svh] md:h-[58svh]" />
        {now && <Weather season={seasons[stop]} />}

        <motion.div
          style={
            reduced
              ? undefined
              : { opacity: heroOpacity, y: heroY, visibility: heroVisibility }
          }
          className="relative z-10 pt-[14svh] md:pt-[17svh]"
        >
          <Hero scene={scene} />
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
      </motion.div>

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
