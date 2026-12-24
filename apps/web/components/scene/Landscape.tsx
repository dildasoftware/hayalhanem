'use client';

import { motion, type MotionValue } from 'framer-motion';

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
    <motion.path
      d={`M${x} ${y - h}C${x + w * 0.9} ${y - h * 0.55} ${x + w} ${y - h * 0.2} ${x + w * 0.35} ${y - h * 0.06}L${x + w * 0.16} ${y - h * 0.05}V${y}H${x - w * 0.16}V${y - h * 0.05}L${x - w * 0.35} ${y - h * 0.06}C${x - w} ${y - h * 0.2} ${x - w * 0.9} ${y - h * 0.55} ${x} ${y - h}Z`}
      style={{ fill }}
    />
  );
}

/**
 * Hayalhane: tepede, penceresi hep yanan ev.
 * Pencerenin ortası viewBox'ta (1085, 452); hayaller oradan göğe çıkar.
 */
function House({ near }: { near: Fill }) {
  return (
    <g>
      <path d="M1008 560V436H1162V560Z" fill="#F3E3D3" />
      <path d="M1162 560V436H1204V560Z" fill="#D9BFB4" />
      {/* Çıkma ve payandaları */}
      <path d="M996 498V416H1174V498Z" fill="#FFF3E4" />
      <path d="M1174 498V416H1216V498Z" fill="#E4CABD" />
      <path d="M1008 498L1022 516V498ZM1162 498L1148 516V498Z" fill="#8E2A35" />
      {/* Geniş saçaklı kiremit çatı */}
      <path d="M972 418L1034 366H1186L1240 418Z" fill="#C21F3A" />
      <path d="M972 418H1240V426H972Z" fill="#7F1226" />
      <path d="M1140 372V340H1158V372Z" fill="#E4CABD" />
      {/* Yanan pencere */}
      <g data-pencere className="animate-pencere">
        <path d="M1060 484V448A25 25 0 0 1 1110 448V484Z" fill="#F6B93B" />
        <path d="M1068 484V450A17 17 0 0 1 1102 450V484Z" fill="#FFE2A0" />
      </g>
      <path d="M1084 432H1086V484H1084ZM1064 460H1106V462H1064Z" fill="#8E2A35" />
      <path
        d="M1016 484V450A11 11 0 0 1 1038 450V484ZM1132 484V450A11 11 0 0 1 1154 450V484Z"
        fill="#2B49B0"
      />
      {/* Kapı */}
      <path d="M1072 560V528A14 14 0 0 1 1100 528V560Z" fill="#0B6E70" />
      <motion.path d="M960 566Q1090 540 1250 566V590H960Z" style={{ fill: near }} />
    </g>
  );
}

/** Tepeler, serviler ve ev. Renkler sabit ya da kaydırmaya bağlı MotionValue olabilir. */
export default function Landscape({
  ground = NIGHT_GROUND,
  house = true,
  className = '',
}: {
  ground?: { [K in keyof Ground]: Fill };
  house?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 300 1440 420"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full overflow-visible ${className}`}
    >
      <motion.path
        d="M0 520C120 440 230 430 340 486C430 420 560 396 690 470C800 410 930 400 1040 462C1160 392 1320 400 1440 470V720H0Z"
        style={{ fill: ground.far }}
      />
      <Cypress x={250} y={492} h={70} fill={ground.mid} />
      <Cypress x={276} y={488} h={52} fill={ground.mid} />
      <Cypress x={742} y={476} h={62} fill={ground.mid} />
      <motion.path
        d="M0 600C160 530 330 520 520 572C700 620 820 556 960 548C1120 538 1290 548 1440 588V720H0Z"
        style={{ fill: ground.mid }}
      />
      {house && <House near={ground.mid} />}
      <Cypress x={930} y={574} h={150} fill={ground.tree} />
      <Cypress x={1282} y={582} h={176} fill={ground.tree} />
      <Cypress x={1322} y={590} h={124} fill={ground.tree} />
      <Cypress x={150} y={600} h={128} fill={ground.tree} />
      <motion.path
        d="M0 664C220 606 460 616 700 650C940 684 1200 612 1440 640V720H0Z"
        style={{ fill: ground.near }}
      />
    </svg>
  );
}
