import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lerp, smooth } from './shared';

const MAX = 30;
/** Hilalin gölde durduğu yer: evle bahçenin arkasındaki açık su */
const CENTER = { x: 6, z: -76 };
const SIZE = 10.5;
/** Kamera suya alçaktan bakar; hilal gözde yuvarlak görünsün diye derinlemesine uzatılır */
const STRETCH = 1.6;
const FLOAT_SECONDS = 7;

/**
 * Hilalin üstünde `n` yer. Bir uçtan ötekine doğru dizilir; kandil eklendikçe hilal çizilir,
 * yazılmayan akşam arada boşluk bırakmaz.
 */
export function crescent(n: number): { x: number; z: number }[] {
  const outer = Math.ceil(n * 0.6);
  const inner = n - outer;
  const spots: { x: number; z: number; t: number }[] = [];
  for (let i = 0; i < outer; i++) {
    const t = i / (outer - 1);
    const a = lerp(-2.08, 2.08, t);
    spots.push({ x: Math.cos(a), z: -Math.sin(a), t });
  }
  for (let i = 0; i < inner; i++) {
    const t = (i + 1) / (inner + 1);
    const a = lerp(-1.62, 1.62, t);
    spots.push({ x: Math.cos(a) * 0.84 - 0.42, z: -Math.sin(a) * 0.84, t });
  }
  return spots
    .sort((a, b) => a.t - b.t)
    .map((s) => ({ x: CENTER.x + s.x * SIZE, z: CENTER.z + s.z * SIZE * STRETCH }));
}

/** Suda yüzen kâğıt kandiller. Yeni bırakılan, kıyıdan yerine kendi süzülür. */
export function createLanterns(glow: THREE.Texture) {
  const group = new THREE.Group();
  // Kâğıt: dibi alevin yanında parlak, ağzı koyu turuncu
  const paper = new THREE.CylinderGeometry(0.62, 0.5, 1.15, 6, 4, true).translate(
    0,
    0.78,
    0,
  );
  const p = paper.attributes.position;
  const tint = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const up = smooth(0.2, 1.35, p.getY(i));
    tint.set([lerp(2.9, 1.25, up), lerp(1.35, 0.36, up), lerp(0.34, 0.06, up)], i * 3);
  }
  paper.setAttribute('color', new THREE.BufferAttribute(tint, 3));
  const wood = mergeGeometries([
    new THREE.CylinderGeometry(0.74, 0.7, 0.14, 6).translate(0, 0.16, 0),
    new THREE.TorusGeometry(0.62, 0.035, 4, 6)
      .rotateX(Math.PI / 2)
      .rotateY(Math.PI / 6)
      .translate(0, 1.35, 0),
  ]);
  const body = new THREE.InstancedMesh(
    paper,
    new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }),
    MAX,
  );
  const base = new THREE.InstancedMesh(
    wood,
    new THREE.MeshStandardMaterial({ color: 0x5b3a22, roughness: 0.9 }),
    MAX,
  );
  // Örnekler gölün her yerinde; tek bir kutuya göre elenmesinler
  body.frustumCulled = base.frustumCulled = false;
  group.add(body, base);
  const halos = Array.from({ length: MAX }, () => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        color: 0xd9762a,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    group.add(s);
    return s;
  });

  /** Kandilin yola çıktığı an; hazır gelenler için geçmişte kalır */
  let born: number[] = [];
  let spots = crescent(29);
  let clock = 0;
  const m = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const one = new THREE.Vector3(1, 1, 1);
  group.visible = false;

  return {
    group,
    get count() {
      return born.length;
    },
    /** `total` hilalin kaç yeri olduğu; `drift` ile yeni kandil kıyıdan süzülür */
    set(count: number, total: number, drift: boolean) {
      if (total && spots.length !== total) spots = crescent(Math.min(total, MAX));
      const n = Math.min(count, spots.length);
      born = born.slice(0, n);
      while (born.length < n) born.push(drift ? clock : -FLOAT_SECONDS);
    },
    tick(time: number) {
      clock = time;
      body.count = base.count = born.length;
      halos.forEach((h, i) => (h.visible = i < born.length));
      born.forEach((start, i) => {
        const e = smooth(0, 1, (time - start) / FLOAT_SECONDS);
        const { x, z } = spots[i];
        at.set(
          lerp(-1.5, x, e) + Math.sin(time * 0.31 + i * 2.1) * 0.16,
          Math.sin(time * 0.9 + i * 1.7) * 0.04 - 0.04,
          lerp(-46, z, e) + Math.cos(time * 0.27 + i) * 0.2,
        );
        turn.setFromAxisAngle(up, i * 1.3 + Math.sin(time * 0.2 + i) * 0.4);
        m.compose(at, turn, one);
        body.setMatrixAt(i, m);
        base.setMatrixAt(i, m);
        halos[i].position.set(at.x, at.y + 0.8, at.z);
        halos[i].scale.setScalar(
          3.6 + Math.sin(time * 7.3 + i * 5) * 0.12 + Math.sin(time * 3.1 + i) * 0.18,
        );
      });
      body.instanceMatrix.needsUpdate = base.instanceMatrix.needsUpdate = true;
    },
  };
}
