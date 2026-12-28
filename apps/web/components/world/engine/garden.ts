import * as THREE from 'three';
import { treeHeight } from '@hayalhanem/shared';
import { heightAt } from './land';
import { treeMaterials, type TreeModel } from './plants';
import { rng, smooth, type Shared } from './shared';
import { DETAIL_LAYER } from './water';

/** Bir hayalin bahçedeki ağacı */
export interface GardenTree {
  id: string;
  /** Tamamlanan adım sayısı */
  done: number;
  fulfilled: boolean;
}

/** İlk yer evin yanındaki ağaç (ana sayfanın anlatıcısı), gerisi çayırdaki hayaller */
const SPOTS: [number, number][] = [
  [4.3, -25],
  [-14.5, -23.5],
  [-20, -25],
  [-9.5, -25.5],
  [-25.5, -23.5],
  [-16.5, -29.5],
  [-11.5, -31],
  [-22, -31],
  [-6.5, -29.5],
  [-28, -28.5],
  [-17.5, -34.5],
  [-12.5, -35.5],
  [-24, -35],
  [-30.5, -24],
  [-7.5, -34],
];
const HEARTH = 0;
export const GARDEN_CAPACITY = SPOTS.length - 1;
export const GARDEN_CENTER = new THREE.Vector3(-17, 1, -27);

/** Yaprak dokusunun düz renkli, dolu noktası */
const LEAF_UV = [0.258, 0.883] as const;

/** İki yapraklı ince filiz; boyu 1'e göre çizilir */
function saplingGeometry() {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.06, 0),
    new THREE.Vector3(0.03, 0.3, 0.01),
    new THREE.Vector3(-0.015, 0.6, 0),
    new THREE.Vector3(0.02, 0.92, 0.01),
  ]);
  const wood = new THREE.TubeGeometry(curve, 12, 0.011, 7);
  const r = rng(12);
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const v = new THREE.Vector3();
  const turn = new THREE.Euler();
  const ROWS = 5;
  const COUNT = 11;
  for (let i = 0; i < COUNT; i++) {
    const t = 0.3 + (i / (COUNT - 1)) * 0.7;
    const root = curve.getPoint(t);
    const len = 0.36 - t * 0.14 + r() * 0.05;
    // Alttakiler yana açılır, tepedekiler göğe uzanır
    turn.set(1.25 - t * 0.85 + r() * 0.2, i * 2.4 + r() * 0.4, 0, 'YXZ');
    const base = pos.length / 3;
    for (let row = 0; row <= ROWS; row++) {
      const k = row / ROWS;
      const w = Math.sin(Math.PI * Math.pow(k, 0.75)) * len * 0.24;
      for (const side of [-1, 0, 1]) {
        // Orta damar içe kıvrık, uç hafif sarkık
        v.set(side * w, k * len, Math.abs(side) * w * 0.45 + k * k * len * 0.3);
        v.applyEuler(turn).add(root);
        pos.push(v.x, v.y, v.z);
        v.set(v.x * 1.2 + side * 0.12, 0.42, v.z * 1.2).normalize();
        nor.push(v.x, v.y, v.z);
        // Dokunun yalnızca dolu, düz bir köşesi kullanılır
        uv.push(LEAF_UV[0] + side * 0.008, LEAF_UV[1] + (k - 0.5) * 0.016);
      }
      if (row < ROWS)
        for (const c of [0, 1]) {
          const a = base + row * 3 + c;
          idx.push(a, a + 1, a + 3, a + 1, a + 4, a + 3);
        }
    }
  }
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  leaves.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  leaves.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  leaves.setIndex(idx);
  return { wood, leaves };
}

interface Plant {
  id: string | null;
  at: THREE.Vector3;
  turn: number;
  h: number;
  goal: number;
  bloom: number;
  bloomGoal: number;
  spark: THREE.Sprite;
  seed: number;
}

/** Hayallerin bahçesi: adımlar tamamlandıkça filiz fidana, fidan ağaca döner. */
export function createGarden(
  u: Shared,
  oak: TreeModel,
  maps: { bark: THREE.Texture; leaf: THREE.Texture },
  glow: THREE.Texture,
) {
  const group = new THREE.Group();
  const { bark, leaf } = treeMaterials(u, maps, 'hayal');
  const sapling = saplingGeometry();
  const N = SPOTS.length;
  const bloomAttr = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material) => {
    const g = geo.clone();
    g.setAttribute('aBloom', bloomAttr);
    const m = new THREE.InstancedMesh(g, mat, N);
    m.castShadow = true;
    m.frustumCulled = false;
    group.add(m);
    return m;
  };
  const grown = [mesh(oak.wood, bark), mesh(oak.leaves, leaf)];
  const young = [mesh(sapling.wood, bark), mesh(sapling.leaves, leaf)];

  const plants: Plant[] = SPOTS.map(([x, z], i) => {
    // Her ağacın üstünde hayalin kendi ışığı durur
    const spark = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    spark.visible = false;
    group.add(spark);
    return {
      id: i === HEARTH ? 'ev' : null,
      at: new THREE.Vector3(x, heightAt(x, z) - 0.06, z),
      turn: i * 2.17 + 2.2,
      h: 0,
      goal: 0,
      bloom: 0,
      bloomGoal: 0,
      spark,
      seed: i * 1.9,
    };
  });

  // Büyüme anında ağacın çevresinde dönerek yükselen ışık tozu
  const M = 110;
  const r = rng(88);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(M * 3), 3));
  dustGeo.setAttribute(
    'aRnd',
    new THREE.BufferAttribute(Float32Array.from({ length: M * 4 }, r), 4),
  );
  const dustUniforms = {
    uAt: { value: new THREE.Vector3() },
    uBorn: { value: -99 },
    uH: { value: 1 },
    uScale: { value: 1 },
  };
  const dust = new THREE.Points(
    dustGeo,
    new THREE.ShaderMaterial({
      uniforms: { ...u, ...dustUniforms },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec4 aRnd;uniform float uTime,uBorn,uH,uScale;uniform vec3 uAt;varying float vA;
        void main(){
          float t=(uTime-uBorn-aRnd.x*1.1)/2.4;
          float a=aRnd.y*6.28+t*3.6;
          float r=(.12+aRnd.z*.42)*uH*(1.-t*.35);
          vec3 p=uAt+vec3(cos(a)*r,t*uH*1.15+aRnd.w*.25,sin(a)*r);
          vA=step(0.,t)*step(t,1.)*sin(clamp(t,0.,1.)*3.14159);
          vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
          gl_PointSize=(.05+aRnd.w*.07)*uScale*380./max(-v.z,.6);
        }`,
      fragmentShader: /* glsl */ `
        varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float k=pow(max(1.-d,0.),2.4);
        gl_FragColor=vec4(vec3(1.,.78,.34)*k*2.6,vA*k);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }),
  );
  dust.frustumCulled = false;
  dust.layers.set(DETAIL_LAYER);
  group.add(dust);

  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  const s3 = new THREE.Vector3();
  let focus: Plant | null = null;

  const find = (id: string) => plants.find((p) => p.id === id);
  const celebrate = (p: Plant) => {
    dustUniforms.uAt.value.copy(p.at);
    dustUniforms.uH.value = Math.max(p.goal, 1.2);
    dustUniforms.uBorn.value = u.uTime.value;
  };

  return {
    group,
    dustScale: dustUniforms.uScale,
    /**
     * Bahçedeki ağaçları verilen listeye eşitler; odak varsa yalnızca o ağacı günceller,
     * gerisi yerinde kalır. Ağaç aynı oturumda hep aynı yerde durur.
     */
    set(list: GardenTree[], focusId?: string) {
      if (!focusId)
        for (const p of plants)
          if (p.id && p.id !== 'ev' && !list.some((t) => t.id === p.id)) {
            p.id = null;
            p.goal = p.bloomGoal = 0;
          }
      for (const t of list) {
        let p = find(t.id);
        const planted = !p;
        p ??= plants.find((x) => !x.id && x.h < 0.05) ?? plants.find((x) => !x.id);
        // Bahçe doluysa odaktaki hayal ilk yeri ödünç alır
        if (!p && focusId) p = plants[1];
        if (!p) continue;
        p.id = t.id;
        const goal = treeHeight(t.done, t.fulfilled);
        const grew = goal > p.goal + 0.01;
        p.goal = goal;
        p.bloomGoal = t.fulfilled ? 1 : 0;
        if (grew && focusId && (!planted || t.done === 0)) celebrate(p);
      }
      focus = focusId ? (find(focusId) ?? null) : null;
    },
    /** Evin yanındaki ağaç; ana sayfada kaydırdıkça büyür */
    hearth(height: number, bloom: number) {
      plants[HEARTH].goal = height;
      plants[HEARTH].bloomGoal = bloom;
    },
    focus: () => focus,
    /** @returns bir ağaç hâlâ büyüyorsa true (gölge yenilensin) */
    tick(time: number, dt: number, snap: boolean, lamp: number): boolean {
      let moving = false;
      plants.forEach((p, i) => {
        // Yakın bakışta odaktaki ağacın önünü ve arkasını kapatanlar çekilir
        const blocks =
          focus &&
          p !== focus &&
          Math.abs(p.at.x - focus.at.x) < (p.at.z > focus.at.z ? 7 : 4.5);
        const goal = blocks ? 0 : p.goal;
        const k = snap ? 1 : 1 - Math.exp(-dt * (blocks ? 5 : 1.5));
        if (Math.abs(goal - p.h) > 0.01) moving = true;
        p.h += (goal - p.h) * k;
        p.bloom += (p.bloomGoal - p.bloom) * (snap ? 1 : 1 - Math.exp(-dt * 0.9));
        bloomAttr.setX(i, p.bloom);

        // Filiz küçülürken ağaç aynı yerden çıkar
        const old = smooth(1.7, 2.4, p.h);
        q.setFromAxisAngle(up, p.turn);
        for (const [meshes, scale] of [
          [young, p.h * (1 - old)],
          [grown, p.h * old],
        ] as const) {
          m4.compose(p.at, q, s3.setScalar(Math.max(scale, 0.0001)));
          for (const x of meshes) x.setMatrixAt(i, m4);
        }

        const lit = i !== HEARTH && p.h > 0.05;
        p.spark.visible = lit;
        if (lit) {
          p.spark.position.set(
            p.at.x,
            p.at.y +
              p.h * 1.02 +
              0.2 +
              Math.min(p.h, 4) * 0.08 +
              Math.sin(time * 0.9 + p.seed) * 0.08,
            p.at.z,
          );
          p.spark.scale.setScalar(
            (0.55 + Math.min(p.h, 5) * 0.22 + p.bloom * 1.2) *
              (0.92 + 0.08 * Math.sin(time * 1.9 + p.seed)),
          );
          p.spark.material.color.setRGB(1, 0.86 - p.bloom * 0.2, 0.6 - p.bloom * 0.36);
          p.spark.material.opacity = Math.min(p.h, 1) * (0.1 + 0.8 * lamp);
        }
      });
      for (const x of [...young, ...grown]) x.instanceMatrix.needsUpdate = true;
      bloomAttr.needsUpdate = true;
      dust.visible = time - dustUniforms.uBorn.value < 4;
      return moving;
    },
    /** Hayal ağaçlarının ışıkları; etiketler bunları izler */
    each(fn: (id: string, light: THREE.Vector3) => void) {
      plants.forEach((p, i) => {
        if (i !== HEARTH && p.id) fn(p.id, p.spark.position);
      });
    },
  };
}
