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
    sun: [-0.02, 0.085, -1],
  },
  gunduz: {
    zenith: 0x2a63b4,
    horizon: 0xbcd6ea,
    fog: 0xaac4da,
    key: 0xfff0d6,
    keyPower: 3.2,
    ambient: 0xa9c4e6,
    ambientPower: 1.7,
    stars: 0,
    lamp: 0.12,
    glow: 0.7,
    moon: 0,
    cloud: 0.85,
    sun: [0.75, 0.62, 0.35],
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
      sun: v.sun && new THREE.Vector3(...v.sun).normalize(),
    },
  ]),
) as Record<Hour, Look>;
