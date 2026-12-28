import * as THREE from 'three';
import type { Hour } from '../../../lib/seasons';

/** Günün dört ışığı. Renkler doğrusal uzaya three tarafından çevrilir. */
const raw = {
  gece: {
    zenith: 0x070e26,
    horizon: 0x2f5085,
    fog: 0x263f6b,
    key: 0x9dbcff,
    keyPower: 1.5,
    ambient: 0x3d5b9a,
    ambientPower: 1.15,
    stars: 1,
    lamp: 1,
    glow: 1,
    moon: 1,
    cloud: 0.42,
    haze: 1,
    puff: 0,
    bloom: 0.34,
    exposure: 1.12,
    grade: [1.04, 1.03, 0],
    sun: null,
  },
  seher: {
    zenith: 0x35538f,
    horizon: 0xf4b08a,
    fog: 0xb99aa6,
    key: 0xffb27a,
    keyPower: 2.5,
    ambient: 0x8f9cc8,
    ambientPower: 1.25,
    stars: 0.12,
    lamp: 0.75,
    glow: 1.5,
    moon: 0.12,
    cloud: 0.75,
    haze: 0.75,
    puff: 0.7,
    bloom: 0.26,
    exposure: 1.08,
    grade: [1.12, 1.06, 0.35],
    sun: [-0.02, 0.085, -1],
  },
  gunduz: {
    zenith: 0x1557b8,
    horizon: 0x8fc4ee,
    fog: 0x9cc3e6,
    key: 0xffe0b0,
    keyPower: 4.4,
    ambient: 0xa4c0e4,
    ambientPower: 1.3,
    stars: 0,
    lamp: 0,
    glow: 0.7,
    moon: 0,
    cloud: 0.35,
    haze: 0.34,
    puff: 1,
    bloom: 0.1,
    exposure: 1.02,
    grade: [1.2, 1.1, 0.5],
    sun: [-0.74, 0.44, 0.46],
  },
  aksam: {
    zenith: 0x1c2b5e,
    horizon: 0xe98a5c,
    fog: 0x7f6280,
    key: 0xff8f58,
    keyPower: 2,
    ambient: 0x5f659c,
    ambientPower: 1.15,
    stars: 0.4,
    lamp: 1,
    glow: 1.3,
    moon: 0.5,
    cloud: 0.7,
    haze: 0.85,
    puff: 0.55,
    bloom: 0.32,
    exposure: 1.12,
    grade: [1.06, 1.04, 0.2],
    sun: [0.3, 0.05, -1],
  },
} as const;

export interface Look {
  zenith: THREE.Color;
  horizon: THREE.Color;
  fog: THREE.Color;
  key: THREE.Color;
  ambient: THREE.Color;
  stars: number;
  lamp: number;
  glow: number;
  moon: number;
  cloud: number;
  /** Uzaklık pusunun yoğunluğu */
  haze: number;
  /** Kümülüs bulutları */
  puff: number;
  bloom: number;
  exposure: number;
  /** Renk ayarı: doygunluk, karşıtlık, sıcaklık */
  grade: THREE.Vector3;
  sun: THREE.Vector3 | null;
}

export const LOOKS = Object.fromEntries(
  Object.entries(raw).map(([k, v]) => [
    k,
    {
      zenith: new THREE.Color(v.zenith),
      horizon: new THREE.Color(v.horizon),
      fog: new THREE.Color(v.fog),
      key: new THREE.Color(v.key).multiplyScalar(v.keyPower),
      ambient: new THREE.Color(v.ambient).multiplyScalar(v.ambientPower),
      stars: v.stars,
      lamp: v.lamp,
      glow: v.glow,
      moon: v.moon,
      cloud: v.cloud,
      haze: v.haze,
      puff: v.puff,
      bloom: v.bloom,
      exposure: v.exposure,
      grade: new THREE.Vector3(...v.grade),
      sun: v.sun && new THREE.Vector3(...v.sun).normalize(),
    },
  ]),
) as Record<Hour, Look>;
