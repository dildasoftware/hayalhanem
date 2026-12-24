'use client';

import { motion, type MotionValue } from 'framer-motion';
import { SEASON_GROUND, SEASONS, type Season } from '../../lib/seasons';
import { SEASON_DETAILS, TUFTS } from './SeasonDetails';

export interface Ground {
  far: string;
  mid: string;
  near: string;
  tree: string;
}
type Fill = string | MotionValue<string>;

export const NIGHT_GROUND: Ground = {
  far: '#2B49B0',
  mid: '#1D3489',
  near: '#101C5C',
  tree: '#0B1340',
};

/** Servi: Osmanlı bahçesinin ve minyatürünün ağacı. */
function Cypress({ x, y, h, fill }: { x: number; y: number; h: number; fill: Fill }) {
  const w = h * 0.17;
  return (
    <g>
      <motion.path
        d={`M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.55} ${x + w} ${y - h * 0.2} ${x + w * 0.35} ${y - h * 0.06}L${x + w * 0.16} ${y - h * 0.05}V${y}H${x - w * 0.16}V${y - h * 0.05}L${x - w * 0.35} ${y - h * 0.06}C${x - w} ${y - h * 0.2} ${x - w * 0.9} ${y - h * 0.55} ${x} ${y - h}Z`}
        style={{ fill }}
      />
      {h > 100 && (
        <path
          d={`M${x} ${y - h * 0.8}V${y - h * 0.12}M${x} ${y - h * 0.5}l${w * 0.42} ${-h * 0.1}M${x} ${y - h * 0.36}l${-w * 0.45} ${-h * 0.11}M${x} ${y - h * 0.24}l${w * 0.48} ${-h * 0.11}`}
          stroke="#FFFFFF"
          strokeOpacity=".16"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
    </g>
  );
}

/** Uzaktaki köy: birkaç ev, küçük bir kubbe ve minare, yanan pencereler. */
function Village() {
  return (
    <g transform="translate(262 -6)">
      <path d="M548 452V396L551 384L554 396V452Z" fill="#C9D6F5" />
      <path d="M544 414H558V418H544Z" fill="#C9D6F5" />
      <path d="M562 452V432A24 24 0 0 1 610 432V452Z" fill="#C9D6F5" />
      <path d="M585 400H587V409H585Z" fill="#F6B93B" />
      <path
        d="M612 456V436L628 426L644 436V456ZM648 462V444L661 435L674 444V462ZM514 456V440L527 431L540 440V456Z"
        fill="#E6CFC8"
      />
      <path
        d="M609 438L628 424L647 438ZM645 446L661 433L677 446ZM511 442L527 429L543 442Z"
        fill="#A62A40"
      />
      <g fill="#F6B93B" className="animate-pencere">
        <path d="M583 452V442A4 4 0 0 1 591 442V452ZM624 450V443H631V450ZM658 457V450H664V457ZM524 452V445H530V452Z" />
      </g>
    </g>
  );
}

/**
 * Hayalhane: tepede, penceresi hep yanan ev.
 * Pencere `data-pencere` ile bulunur; hayaller oradan göğe çıkar.
 */
function House({ ground }: { ground: Fill }) {
  return (
    <g>
      {/* Baca dumanı */}
      <g fill="#FFFFFF">
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx="1149"
            cy="330"
            r="8"
            className="animate-duman opacity-0"
            style={{ animationDelay: `${i * 2}s` }}
          />
        ))}
      </g>
      <path d="M1008 560V436H1162V560Z" fill="#F3E3D3" />
      <path d="M1162 560V436H1204V560Z" fill="#D9BFB4" />
      {/* Taş temel */}
      <path d="M1008 540H1204V566H1008Z" fill="#B9A3A8" />
      <path
        d="M1030 540V552M1062 540V552M1112 540V552M1140 540V552M1180 540V552M1008 552H1204"
        stroke="#94808C"
        strokeWidth="2"
      />
      {/* Cumba ve payandaları */}
      <path d="M996 498V416H1174V498Z" fill="#FFF3E4" />
      <path d="M1174 498V416H1216V498Z" fill="#E4CABD" />
      <path d="M996 492H1216V500H996Z" fill="#8E2A35" />
      <path d="M1008 500L1024 518V500ZM1162 500L1146 518V500Z" fill="#8E2A35" />
      {/* Geniş saçaklı kiremit çatı */}
      <path d="M1140 372V340H1158V372Z" fill="#E4CABD" />
      <path d="M1136 338H1162V344H1136Z" fill="#A98C92" />
      <path d="M972 418L1034 366H1186L1240 418Z" fill="#C21F3A" />
      <path
        d="M1019 379H1200M1003 392H1213M988 405H1227"
        stroke="#9C142C"
        strokeWidth="3"
        strokeDasharray="13 3"
      />
      <path d="M972 418H1240V426H972Z" fill="#7F1226" />
      {/* Yanan pencere */}
      <path d="M1054 487V448A31 31 0 0 1 1116 448V487Z" fill="#8E2A35" />
      <g data-pencere className="animate-pencere">
        <path d="M1060 484V448A25 25 0 0 1 1110 448V484Z" fill="#F6B93B" />
        <path d="M1068 484V450A17 17 0 0 1 1102 450V484Z" fill="#FFE2A0" />
      </g>
      <path d="M1084 424H1086V484H1084ZM1060 460H1110V462H1060Z" fill="#8E2A35" />
      <path
        d="M1016 484V450A11 11 0 0 1 1038 450V484ZM1132 484V450A11 11 0 0 1 1154 450V484Z"
        fill="#2B49B0"
      />
      <path
        d="M1026 440H1028V484H1026ZM1142 440H1144V484H1142ZM1186 446H1204V480H1186Z"
        fill="#8E2A35"
      />
      {/* Kapı ve üstündeki kandil */}
      <path d="M1066 562V526A20 20 0 0 1 1106 526V562Z" fill="#F6B93B" />
      <path d="M1071 562V527A15 15 0 0 1 1101 527V562Z" fill="#0B6E70" />
      <path d="M1085 514H1087V562H1085Z" fill="#084F52" />
      <circle cx="1093" cy="540" r="2" fill="#F6B93B" />
      <motion.path d="M960 566Q1090 546 1250 566V590H960Z" style={{ fill: ground }} />
    </g>
  );
}

export type SeasonMix = Record<Season, number | MotionValue<number>>;

/**
 * Tepeler, köy, serviler ve ev.
 * Tek mevsim için `season` yeter; mevsimler arası geçişte `ground` ve `mix` MotionValue alır.
 */
export default function Landscape({
  season,
  ground = season ? SEASON_GROUND[season] : NIGHT_GROUND,
  mix,
  className = '',
}: {
  season?: Season;
  ground?: { [K in keyof Ground]: Fill };
  mix?: SeasonMix;
  className?: string;
}) {
  return (
    <svg
      // framer-motion sabit renk değişimini izlemez; mevsim gelince yeniden çizilir
      key={season ?? 'gecis'}
      viewBox="0 300 1440 420"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-visible ${className}`}
    >
      <motion.path
        d="M0 520C120 440 230 430 340 486C430 420 560 396 690 470C800 410 930 400 1040 462C1160 392 1320 400 1440 470V720H0Z"
        style={{ fill: ground.far }}
      />
      <Village />
      <path
        d="M340 486C430 420 560 396 690 470M690 470C800 410 930 400 1040 462"
        stroke="#fff"
        strokeOpacity=".14"
        strokeWidth="3"
        fill="none"
      />
      <Cypress x={250} y={492} h={70} fill={ground.mid} />
      <Cypress x={276} y={488} h={52} fill={ground.mid} />
      <motion.path
        d="M0 600C160 530 330 520 520 572C700 620 820 556 960 548C1120 538 1290 548 1440 588V720H0Z"
        style={{ fill: ground.mid }}
      />
      <path
        d={TUFTS.join('')}
        stroke="#fff"
        strokeOpacity=".22"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <House ground={ground.mid} />
      {/* Eve çıkan patika */}
      <path
        d="M1072 562C1066 584 1020 590 1000 606C976 626 1010 640 960 668L1012 672C1052 642 1030 628 1050 610C1070 594 1096 588 1100 562Z"
        fill="#F3E3D3"
        opacity=".55"
      />
      <Cypress x={930} y={574} h={150} fill={ground.tree} />
      <Cypress x={1282} y={582} h={176} fill={ground.tree} />
      <Cypress x={1322} y={590} h={124} fill={ground.tree} />
      <Cypress x={150} y={600} h={128} fill={ground.tree} />
      <motion.path
        d="M0 664C220 606 460 616 700 650C940 684 1200 612 1440 640V720H0Z"
        style={{ fill: ground.near }}
      />
      {mix
        ? SEASONS.map((s) => (
            <motion.g key={s} style={{ opacity: mix[s] }}>
              {SEASON_DETAILS[s]}
            </motion.g>
          ))
        : season && SEASON_DETAILS[season]}
    </svg>
  );
}
