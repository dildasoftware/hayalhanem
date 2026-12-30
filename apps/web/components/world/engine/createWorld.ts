import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import type { Hour, Season } from '../../../lib/seasons';
import { createAir, createBirds, createMist, createSmoke } from './air';
import { createDock, createHouse, createMosque } from './house';
import { createGarden, GARDEN_CENTER, type GardenTree } from './garden';
import { GRADE } from './grade';
import { createLanterns } from './lanterns';
import { createLand, createRocks, depthMap, heightAt, HOUSE_AT } from './land';
import { LOOKS } from './looks';
import {
  createFlowers,
  createForest,
  createGrass,
  createTrees,
  loadTree,
  spruceSpots,
} from './plants';
import { breathe, createUniforms, glowTexture, lerp, RIPPLES, smooth } from './shared';
import { createSky } from './sky';
import { createWater, DETAIL_LAYER } from './water';

export type { GardenTree };

export interface SkyLight {
  id: string;
  /** Ekrandaki yeri, 0-1 */
  x: number;
  y: number;
  bright?: boolean;
}

export interface WorldState {
  hour: Hour;
  season: Season;
  /** Ay evresi: 0 yeni ay, 0.5 dolunay */
  phase: number;
}

/** Kaydırma yolculuğu ya da sabit bakış */
export type View = 'yolculuk' | 'gok' | 'mektup' | 'kapi' | 'bahce' | 'fidan' | 'kandil';

export interface WorldOptions extends WorldState {
  view: View;
}

export interface World {
  /** Işıkların her karedeki ekran yeri; etiketler onları izler */
  onLight: ((id: string, x: number, y: number) => void) | null;
  /** Hayal ağaçlarının her karedeki ekran yeri */
  onTree: ((id: string, x: number, y: number) => void) | null;
  /** En düşük çözünürlükte bile akmıyorsa bir kez çağrılır */
  onWeak: (() => void) | null;
  /** Kamerayı bulunduğu yerden yeni bakışa uçurur; bırakılmış ışıkları temizler */
  setView(view: View, seconds?: number): void;
  set(state: Partial<WorldState>, seconds?: number): void;
  setProgress(p: number): void;
  /** Ay evresini geçiş yapmadan değiştirir */
  setPhase(phase: number): void;
  setLights(list: SkyLight[]): void;
  /** Hayal bahçesi; focus verilirse "fidan" bakışı o ağaca yaklaşır */
  setGarden(trees: GardenTree[], focus?: string): void;
  /** Göldeki Ramazan kandilleri; `drift` ile yenisi kıyıdan süzülür. "kandil" bakışında görünür */
  setLanterns(count: number, total: number, drift?: boolean): void;
  /** Işık göğe yükselir; `tree` verilirse pencereden değil o ağaçtan çıkar */
  release(x: number, y: number, tree?: string): Promise<void>;
  pointer(x: number, y: number): void;
  /** Ekranda dokunulan yer suya denk gelirse halka açar */
  ripple(x: number, y: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  /** Tek kare çizer (hareket azaltma açıkken ve önizleme üretirken) */
  still(time?: number): void;
  dispose(): void;
}

type V3 = [number, number, number];
type Shot = { p: number; at: V3; to: V3; fov: number };

const WIDE: Record<View, Shot[]> = {
  yolculuk: [
    { p: 0, at: [0, 2.55, 15.5], to: [3.4, 5.3, -20], fov: 43 },
    { p: 0.14, at: [0, 2.6, 14.4], to: [3.4, 5.6, -20], fov: 43 },
    { p: 0.27, at: [0.6, 2.5, 8], to: [4.6, 5, -22], fov: 43 },
    { p: 0.46, at: [-2.6, 2.3, 6], to: [3, 4.6, -24], fov: 43 },
    { p: 0.65, at: [-6.5, 4.2, 6], to: [2.6, 5, -26], fov: 43 },
    { p: 0.84, at: [-9, 10, 6], to: [2.4, 6, -30], fov: 46 },
    { p: 1, at: [-13, 17, 12], to: [1, 7, -40], fov: 47 },
  ],
  gok: [{ p: 0, at: [0, 2.7, 15], to: [3, 13, -20], fov: 54 }],
  mektup: [{ p: 0, at: [1, 2.4, 12], to: [2.4, 5.4, -20], fov: 46 }],
  kapi: [{ p: 0, at: [3, 2.5, 9], to: [8.6, 5.4, -20], fov: 50 }],
  bahce: [{ p: 0, at: [-11, 4.4, -5], to: [-21.5, 4.6, -28], fov: 48 }],
  // Ağacın yerine ve boyuna göre her karede hesaplanır
  fidan: [{ p: 0, at: [-14, 2.4, -14], to: [-16, 2, -24], fov: 42 }],
  kandil: [{ p: 0, at: [-2, 17, -28], to: [-8.5, 5.5, -76], fov: 48 }],
};
/** Dik ekranda yazı üstte, ev altta durur */
const TALL: Record<View, Shot[]> = {
  yolculuk: [
    { p: 0, at: [2, 2.6, 15.5], to: [9, 17, -20], fov: 62 },
    { p: 0.14, at: [2, 2.6, 14.5], to: [9, 17, -20], fov: 62 },
    { p: 0.27, at: [2, 2.6, 10], to: [9.4, 13.5, -20], fov: 62 },
    { p: 0.46, at: [1, 2.6, 6], to: [9.6, 11.2, -20], fov: 62 },
    { p: 0.65, at: [0, 4, 6], to: [9.4, 11.4, -22], fov: 62 },
    { p: 0.84, at: [-2, 9, 11], to: [8, 11.4, -24], fov: 62 },
    { p: 1, at: [-4, 14, 16], to: [7, 11.6, -28], fov: 62 },
  ],
  gok: [{ p: 0, at: [2, 2.7, 15], to: [8, 16, -20], fov: 66 }],
  mektup: [{ p: 0, at: [2, 2.6, 13], to: [8.5, 10, -20], fov: 62 }],
  kapi: [{ p: 0, at: [2, 2.6, 13], to: [8.5, 8, -20], fov: 62 }],
  bahce: [{ p: 0, at: [-16, 5.6, 4], to: [-17.5, 10, -28], fov: 64 }],
  fidan: [{ p: 0, at: [-14, 2.4, -14], to: [-14, 2, -24], fov: 50 }],
  kandil: [{ p: 0, at: [6, 20, -24], to: [6, 15, -76], fov: 62 }],
};

const MOON = {
  yolculuk: new THREE.Vector3(0.235, 0.34, -1).normalize(),
  // Panelde kamera yukarı baktığı için ay da yükselir
  gok: new THREE.Vector3(0.33, 0.73, -1).normalize(),
  bahce: new THREE.Vector3(-0.2, 0.3, -1).normalize(),
  // Telefonda yazının sağ üstünde
  dik: new THREE.Vector3(0.38, 0.98, -1).normalize(),
};
const SEASON_ON = {
  kis: [1, 0, 0, 0],
  bahar: [0, 1, 0, 0],
  yaz: [0, 0, 1, 0],
  guz: [0, 0, 0, 1],
} as const;

/** Kalite düzeylerinin çözünürlük payı */
const SCALES = [1, 1, 0.84, 0.7, 0.58];

export async function createWorld(
  canvas: HTMLCanvasElement,
  opts: WorldOptions,
): Promise<World> {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: small,
    powerPreference: 'high-performance',
    // Ekran kartı olmayan bilgisayarda yavaş çizmek yerine hazır görsel gösterilir
    failIfMajorPerformanceCaveat: true,
  });
  // Bazı tarayıcılar yukarıdaki isteğe rağmen işlemciyle çizer; o zaman da görsele dönülür
  const gl = renderer.getContext();
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const card = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  if (/swiftshader|llvmpipe|basic render|software/i.test(card)) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw new Error('Ekran kartı yok');
  }
  // Hata denetimi derlemenin bitmesini bekletir; geliştirirken açık kalır
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const loader = new THREE.TextureLoader();
  const tex = (n: string) => loader.loadAsync(`/dunya/${n}.webp`);
  const [grassMap, waterMap, moonMap, needle, leaf, bark, atlas, spruce, oak] =
    await Promise.all([
      tex('cimen'),
      tex('su'),
      tex('ay'),
      tex('igne'),
      tex('yaprak'),
      tex('kabuk'),
      tex('orman'),
      loadTree('/dunya/ladin.bin'),
      loadTree('/dunya/mese.bin'),
    ]).catch((e) => {
      renderer.dispose();
      throw e;
    });

  let view = opts.view;
  const camera = new THREE.PerspectiveCamera(
    43,
    window.innerWidth / window.innerHeight,
    0.3,
    1600,
  );
  const inGarden = (v: View) => v === 'bahce' || v === 'fidan';
  const moonOf = (v: View) =>
    inGarden(v)
      ? MOON.bahce
      : camera.aspect < 0.95
        ? MOON.dik
        : v === 'gok'
          ? MOON.gok
          : MOON.yolculuk;
  const moonDir = moonOf(view).clone();
  const u = createUniforms();
  const glow = glowTexture();
  const scene = new THREE.Scene();
  camera.layers.enable(DETAIL_LAYER);

  const sky = createSky(u, moonMap, glow);
  const land = await createLand(u, grassMap, small ? 0.6 : 1);
  const depth = await depthMap();
  const { water, setLite } = createWater(u, waterMap, depth, small ? 384 : 1024);
  const rocks = createRocks(u, small ? 150 : 380);
  await breathe();
  const { house, glassMat, lamps, wood } = createHouse(u);
  house.position.set(HOUSE_AT.x, 1.42, HOUSE_AT.z);
  house.rotation.y = -0.42;
  house.updateMatrixWorld();
  const smoke = createSmoke(u, house.localToWorld(new THREE.Vector3(-2.5, 9.4, -1)));
  const birds = createBirds(u, small ? 9 : 16);
  await breathe();
  const { mosque, light: mosqueLight } = createMosque(u, glow);
  await breathe();
  const {
    dock,
    lamp,
    light: dockLight,
    boat,
    glow: lampGlow,
  } = createDock(u, wood, glow);
  dock.position.set(5.4, 0, -12.2);
  dock.rotation.y = -0.3;
  await breathe();
  const spruces = createTrees(
    u,
    spruce,
    { bark, leaf: needle },
    spruceSpots(small ? 9 : 24),
  );
  await breathe();
  const garden = createGarden(u, oak, { bark, leaf }, glow);
  await breathe();
  const forest = createForest(u, atlas, small ? 1500 : 3800);
  await breathe();
  const grass = await createGrass(u, small ? 11000 : 40000, small ? 6000 : 20000);
  const flowers = createFlowers(u, small ? 180 : 420);
  await breathe();
  const air = createAir(u, small ? 500 : 1500);
  const mist = createMist(u, glow);
  const lanterns = createLanterns(glow);
  scene.add(
    mosque,
    rocks,
    birds,
    sky.group,
    land,
    water,
    house,
    dock,
    spruces,
    garden.group,
    forest,
  );
  scene.add(grass.mesh, flowers, air.group, mist.group, smoke.mesh, lanterns.group);

  const key = new THREE.DirectionalLight(0xffffff, 1);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(key.shadow.camera, {
    left: -30,
    right: 30,
    top: 30,
    bottom: -30,
    near: 1,
    far: 140,
  });
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.05;
  key.target.position.set(12, 0, -16);
  const fill = new THREE.DirectionalLight(0xffffff, 1);
  fill.position.set(-14, 12, 26);
  // Bahçeye bakarken ağaçları önden aydınlatan sıcak ışık
  const gardenLight = new THREE.PointLight(0xffb873, 0, 30, 1.5);
  scene.add(gardenLight);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x20241c, 1);
  scene.add(key, key.target, fill, hemi);

  // Hayallerin ışıkları
  const lightGroup = new THREE.Group();
  scene.add(lightGroup);
  type Orb = {
    id: string;
    x: number;
    y: number;
    seed: number;
    born: number;
    node: THREE.Group;
  };
  let orbs: Orb[] = [];
  const core = new THREE.SphereGeometry(0.16, 16, 12);
  const makeOrb = (bright: boolean) => {
    const g = new THREE.Group();
    const tint = bright ? new THREE.Color(1, 0.6, 0.16) : new THREE.Color(1, 0.86, 0.6);
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        color: tint,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.setScalar(bright ? 5 : 4.4);
    const ball = new THREE.Mesh(
      core,
      new THREE.MeshBasicMaterial({ color: tint.clone().multiplyScalar(6) }),
    );
    g.add(halo, ball);
    return g;
  };
  const flyLight = new THREE.PointLight(0xffb45e, 0, 18, 1.8);
  scene.add(flyLight);

  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.75, 0.92);
  const grade = new ShaderPass(GRADE);

  // ─── Işık ve mevsim durumu ─
  const now = {
    look: { ...LOOKS[opts.hour] },
    season: [...SEASON_ON[opts.season]] as number[],
    phase: opts.phase,
    sun: new THREE.Vector3(),
  };
  const clone = (h: Hour) => {
    const l = LOOKS[h];
    return {
      ...l,
      zenith: l.zenith.clone(),
      horizon: l.horizon.clone(),
      fog: l.fog.clone(),
      key: l.key.clone(),
      ambient: l.ambient.clone(),
      grade: l.grade.clone(),
    };
  };
  now.look = clone(opts.hour);
  now.sun.copy(now.look.sun ?? moonDir);
  const goal = { hour: opts.hour, season: opts.season, phase: opts.phase, speed: 1e6 };

  const COLORS = ['zenith', 'horizon', 'fog', 'key', 'ambient'] as const;
  const NUMBERS = [
    'stars',
    'lamp',
    'glow',
    'moon',
    'cloud',
    'haze',
    'puff',
    'bloom',
    'exposure',
  ] as const;
  const HOUSE_SIDE = new THREE.Vector3(12, 0, -16);
  let shadowFrom = new THREE.Vector3();

  const settle = (dt: number) => {
    const k = 1 - Math.exp(-dt * goal.speed);
    const target = LOOKS[goal.hour];
    for (const c of COLORS) now.look[c].lerp(target[c], k);
    for (const n of NUMBERS) now.look[n] = lerp(now.look[n], target[n], k);
    now.look.grade.lerp(target.grade, k);
    now.sun.lerp(target.sun ?? moonDir, k).normalize();
    SEASON_ON[goal.season].forEach((v, i) => (now.season[i] = lerp(now.season[i], v, k)));
    now.phase = lerp(now.phase, goal.phase, k);
    moonDir.lerp(moonOf(view), k).normalize();

    const l = now.look;
    u.uZenith.value.copy(l.zenith);
    u.uHorizon.value.copy(l.horizon);
    u.uFog.value.copy(l.fog);
    // Hilalde gece biraz daha karanlık olur
    const lit = lerp(
      1,
      0.72 + 0.28 * ((1 - Math.cos(now.phase * Math.PI * 2)) / 2),
      l.moon,
    );
    u.uKey.value.copy(l.key).multiplyScalar(lit);
    u.uAmbient.value.copy(l.ambient);
    u.uStars.value = l.stars;
    u.uGlow.value = l.glow;
    u.uCloud.value = l.cloud;
    u.uHaze.value = l.haze;
    u.uPuff.value = l.puff;
    renderer.toneMappingExposure = l.exposure;
    bloom.strength = l.bloom;
    // Gündüz yalnızca gerçekten parlayan yerler ışır
    bloom.threshold = lerp(1.7, 0.92, smooth(0, 0.35, l.stars + l.lamp * 0.5));
    grade.uniforms.uGrade.value.copy(l.grade);
    lampGlow(l.lamp);
    mosqueLight(l.lamp);
    birds.visible = l.stars < 0.42;
    u.uKeyDir.value.copy(now.sun);
    [u.uSnow.value, u.uSpring.value, air.own.uSummer.value, u.uAutumn.value] = now.season;

    const strength = Math.max(u.uKey.value.r, u.uKey.value.g, u.uKey.value.b);
    key.color.copy(u.uKey.value).multiplyScalar(1 / strength);
    key.intensity = strength;
    key.position.copy(now.sun).multiplyScalar(70);
    key.position.y = Math.max(key.position.y, 13);
    const side = inGarden(view) ? GARDEN_CENTER : HOUSE_SIDE;
    key.target.position.lerp(side, k);
    key.position.add(key.target.position);
    fill.color.copy(l.ambient);
    fill.intensity = lerp(0.85, 0.42, l.stars);
    hemi.color.copy(l.ambient);
    hemi.intensity = lerp(1.25, 0.62, l.stars);
    // Gündüz cam gökyüzünü yansıtır, akşam içeriden ışır
    glassMat.emissive.setRGB(
      lerp(0.42, 1, l.lamp),
      lerp(0.86, 1, l.lamp),
      lerp(2.1, 1, l.lamp),
    );
    glassMat.emissiveIntensity = 0.3 + l.lamp * 1.06;
    smoke.uOn.value = Math.max(now.season[0], l.lamp * 0.7);
    smoke.mesh.visible = smoke.uOn.value > 0.02;
    if (shadowFrom.distanceToSquared(key.position) > 0.5) {
      shadowFrom.copy(key.position);
      renderer.shadowMap.needsUpdate = true;
    }
    sky.setMoon(moonDir, now.phase, l.moon);
    flowers.visible = u.uSpring.value > 0.02;
    air.update();
  };

  // ─── Kamera ─
  let progress = 0;
  let shown = 0;
  const ray = new THREE.Vector3();
  let rippleAt = 0;
  const mouse = new THREE.Vector2();
  const mouseGoal = new THREE.Vector2();
  const at = new THREE.Vector3();
  const to = new THREE.Vector3();
  const trip = {
    at: new THREE.Vector3(),
    to: new THREE.Vector3(),
    fov: 43,
    t: 1,
    dur: 1,
  };
  const pose = { at: new THREE.Vector3(), to: new THREE.Vector3(), fov: 43 };
  /** Odaktaki ağacı kadraja alır: geniş ekranda sağda durur, solda yazıya yer kalır */
  const treeShot = (): Shot | null => {
    const p = garden.focus();
    if (!p) return null;
    const h = Math.max(p.h, 0.8);
    const wide = camera.aspect > 1.2;
    const d = (1.9 + h * 1.55) * (wide ? 1 : 1.12);
    return {
      p: 0,
      at: [p.at.x + d * 0.22, p.at.y + 0.7 + h * 0.32, p.at.z + d],
      to: [p.at.x - (wide ? d * 0.34 : 0), p.at.y + h * 0.56, p.at.z],
      fov: 46,
    };
  };
  const frameCamera = (time: number) => {
    const shots = (camera.aspect < 0.95 ? TALL : WIDE)[view];
    let i = 0;
    while (i < shots.length - 2 && shown > shots[i + 1].p) i++;
    const a = (view === 'fidan' && treeShot()) || shots[i];
    const b = view === 'fidan' ? a : shots[Math.min(i + 1, shots.length - 1)];
    const t = a === b ? 0 : smooth(a.p, b.p, shown);
    at.fromArray(a.at).lerp(new THREE.Vector3(...b.at), t);
    to.fromArray(a.to).lerp(new THREE.Vector3(...b.to), t);
    let fov = lerp(a.fov, b.fov, t);
    // Sayfa değişince kamera eski yerinden yenisine süzülür
    if (trip.t < 1) {
      const e = smooth(0, 1, trip.t);
      at.lerpVectors(trip.at, at, e);
      at.y += Math.sin(e * Math.PI) * 1.1;
      to.lerpVectors(trip.to, to, e);
      fov = lerp(trip.fov, fov, e);
    }
    pose.at.copy(at);
    pose.to.copy(to);
    pose.fov = fov;
    // Elde tutulan kameranın nefesi ve imlece göre kayma
    at.x += mouse.x * 0.85 + Math.sin(time * 0.23) * 0.12;
    at.y += -mouse.y * 0.28 + Math.sin(time * 0.31) * 0.04;
    to.x += mouse.x * 0.5;
    to.y += -mouse.y * 0.5;
    camera.position.copy(at);
    camera.lookAt(to);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    camera.updateMatrixWorld();
  };

  const spotAt = (x: number, y: number, dist: number, out: THREE.Vector3) => {
    ray
      .set(x * 2 - 1, 1 - y * 2, 0.5)
      .unproject(camera)
      .sub(camera.position)
      .normalize();
    return out.copy(camera.position).addScaledVector(ray, dist);
  };

  // ─── Pencereden göğe ─
  let flight: null | {
    node: THREE.Group;
    from: THREE.Vector3;
    x: number;
    y: number;
    start: number;
    dur: number;
    done: () => void;
  } = null;
  let released: { node: THREE.Group; x: number; y: number }[] = [];

  // ─── Döngü ─
  const target = new THREE.WebGLRenderTarget(4, 4, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const output = new OutputPass();
  const composer = small ? null : new EffectComposer(renderer, target);
  if (composer) {
    composer.addPass(new RenderPass(scene, camera));
    composer.addPass(bloom);
    composer.addPass(output);
    composer.addPass(grade);
  }
  /** Ekranın gerçek keskinliği */
  const sharp = Math.min(Math.max(window.devicePixelRatio || 1, small ? 1 : 1.25), 2);
  /** 0 tam kalite. 1 hafif: yansıma küçük ve iki karede bir, ot yarı. Sonrası çözünürlüğü düşürür */
  let level = 0;
  let ratio = sharp;
  const resize = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    ratio = Math.max(Math.min(sharp, 0.75), sharp * SCALES[level]);
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer?.setPixelRatio(ratio);
    composer?.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    (sky.stars.material as THREE.ShaderMaterial).uniforms.uScale.value = ratio;
    air.own.uScale.value = garden.dustScale.value = (h / 850) * ratio * 1.9;
  };

  const tmp = new THREE.Vector3();
  let clock = 0;
  let tickNo = 0;
  /** Yolculukta evin yanındaki ağaç bir yılda filizden çiçeğe büyür */
  const YEAR: [number, number][] = [
    [0, 1.6],
    [0.18, 3.4],
    [0.37, 5.4],
    [0.56, 7.6],
    [0.75, 9.6],
    [0.9, 11.5],
  ];
  const update = (dt: number, snap = false) => {
    clock += dt;
    u.uTime.value = clock;
    settle(dt);
    shown = lerp(shown, progress, 1 - Math.exp(-dt * 5));
    mouse.lerp(mouseGoal, 1 - Math.exp(-dt * 2.4));
    trip.t = Math.min(1, trip.t + dt / trip.dur);
    if (view === 'yolculuk')
      garden.hearth(YEAR.filter(([p]) => shown >= p).at(-1)![1], shown > 0.9 ? 1 : 0);
    else garden.hearth(11.5, 0);
    // Gölge haritası pahalı; ağaç büyürken birkaç karede bir yenilenir
    if (garden.tick(clock, dt, snap, now.look.lamp) && tickNo++ % 4 === 0)
      renderer.shadowMap.needsUpdate = true;
    frameCamera(clock);
    sky.tick(clock);
    sky.turn(clock * 0.0009 + shown * 1.1);
    mist.tick(clock);
    lanterns.group.visible = view === 'kandil' && lanterns.count > 0;
    if (lanterns.group.visible) lanterns.tick(clock);

    const flick = 1 + Math.sin(clock * 9.1) * 0.05 + Math.sin(clock * 23.7) * 0.04;
    for (const l of lamps)
      l.intensity = l.userData.base * now.look.lamp * (0.97 + (flick - 1) * 0.4);
    dockLight.intensity = 16 * now.look.lamp * flick;
    lamp.rotation.z = Math.sin(clock * 0.9) * 0.05;
    boat.position.y = Math.sin(clock * 0.8) * 0.035 - 0.02;
    boat.rotation.z = Math.sin(clock * 0.63) * 0.035;
    boat.rotation.x = Math.sin(clock * 0.47 + 1) * 0.018;
    const focused = view === 'fidan' ? garden.focus() : null;
    if (inGarden(view)) {
      const h = focused?.h ?? 0;
      if (focused) tmp.copy(focused.at).add(ray.set(1.4, 1 + h * 0.55, 2 + h * 0.6));
      else tmp.set(-13, 6, -16);
      gardenLight.position.lerp(tmp, snap ? 1 : 1 - Math.exp(-dt * 3));
      grass.lampAt.value.copy(gardenLight.position);
    } else lamp.getWorldPosition(grass.lampAt.value);
    const warmth = inGarden(view)
      ? now.look.lamp * (focused ? 6 + focused.h * 5 : 46) * (1 - u.uSnow.value * 0.6)
      : 0;
    gardenLight.intensity = lerp(
      gardenLight.intensity,
      warmth,
      snap ? 1 : 1 - Math.exp(-dt * 2),
    );
    grass.lampOn.value = now.look.lamp;
    if (api.onTree)
      garden.each((id, light) => {
        tmp.copy(light).project(camera);
        api.onTree!(id, tmp.x / 2 + 0.5, 0.5 - tmp.y / 2);
      });

    for (const o of orbs) {
      const age = Math.max(0, clock - o.born);
      const rise = 1 - Math.pow(1 - Math.min(age / 2.6, 1), 3);
      const x = o.x + Math.sin(clock * 0.33 + o.seed) * 0.004;
      const y = o.y + Math.sin(clock * 0.5 + o.seed * 2) * 0.008 + (1 - rise) * 0.35;
      spotAt(x, y, 46, o.node.position);
      o.node.scale.setScalar(rise * (0.94 + 0.06 * Math.sin(clock * 1.7 + o.seed)));
      api.onLight?.(o.id, x, y);
    }
    for (const r of released) {
      spotAt(r.x, r.y + Math.sin(clock * 0.6) * 0.006, 46, r.node.position);
    }
    if (flight) {
      const t = Math.min((clock - flight.start) / flight.dur, 1);
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      spotAt(flight.x, flight.y, 46, tmp);
      flight.node.position.lerpVectors(flight.from, tmp, e);
      // Önce pencereden bahçeye süzülür, sonra salınarak yükselir
      const sway = Math.sin(t * Math.PI);
      flight.node.position.x += Math.sin(t * 9) * sway * 0.9;
      flight.node.position.z += sway * 5;
      flight.node.scale.setScalar(lerp(0.35, 1.25, e));
      flyLight.position.copy(flight.node.position);
      flyLight.intensity = 60 * (1 - e) * Math.min(t * 8, 1);
      if (t === 1) {
        released.push({ node: flight.node, x: flight.x, y: flight.y });
        const { done } = flight;
        flight = null;
        flyLight.intensity = 0;
        done();
      }
    }
  };
  const draw = () => (composer ? composer.render() : renderer.render(scene, camera));

  let raf = 0;
  let last = 0;
  const spans: number[] = [];
  let calm = 0;
  /** Son düşüşten önceki kare süresi ve en son tutmayan düzey */
  let before = 0;
  let failed = -1;
  let settled = false;
  /** Tam kalitede bir karenin ekran kartında tuttuğu süre (ms), açılışta ölçülür */
  let cost = 0;
  const setLevel = (next: number) => {
    level = Math.min(Math.max(next, 0), SCALES.length - 1);
    calm = 0;
    const lite = level > 0;
    setLite(lite);
    grass.thin(lite);
    if (target.samples !== (level > 1 ? 2 : 4) && composer) {
      for (const t of [composer.renderTarget1, composer.renderTarget2]) {
        t.samples = level > 1 ? 2 : 4;
        t.dispose();
      }
      target.samples = level > 1 ? 2 : 4;
    }
    resize();
  };
  const pace = (dt: number) => {
    spans.push(dt);
    if (spans.length < 30) return;
    // Ortanca: tek tük takılan kare hüküm verdirmez
    const span = spans.sort((a, b) => a - b)[15];
    spans.length = 0;
    const last = level === SCALES.length - 1;
    if (span > 0.085 && last) return api.onWeak?.();
    if (before && span > before * 0.92 && cost < 16) {
      // Hafifletmek işe yaramadı ve kart güçlü: yavaşlık başka yerden (pil tasarrufu, 30 Hz)
      before = 0;
      settled = true;
      return setLevel(0);
    }
    before = 0;
    if (settled) {
      // Tartı yanılmış: kart sandığımız kadar güçlü değil
      if (span < 0.04) return;
      settled = false;
      cost = Infinity;
    }
    if (span > 0.024 && !last) {
      before = span;
      failed = level;
      return setLevel(level + (span > 0.045 ? 2 : 1));
    }
    calm = span < 0.019 ? calm + 1 : 0;
    if (calm >= 8 && level - 1 > failed) setLevel(level - 1);
  };
  const loop = (t: number) => {
    raf = requestAnimationFrame(loop);
    // 144 Hz ekranda iki karede bir çizilir: göz farkı görmez, kart ısınmaz, sayfa rahat kayar
    if (t - last < 11) return;
    // Karenin zaman damgası start() anından eski olabilir; eksi süre renkleri bozar
    const dt = Math.min(Math.max((t - last) / 1000, 0), 0.1);
    last = t;
    update(dt);
    draw();
    pace(dt);
  };

  resize();
  settle(1);
  goal.speed = 1.6;

  /** Sahnedeki her şeyi ekran kartına azar azar yükler; ilk gerçek kare beklemeden çizilir */
  const warmUp = async () => {
    // Çizim programları arka planda derlenir
    const screen = new THREE.Group();
    const quads = (list: THREE.Material[]) => {
      const g = new THREE.Group();
      for (const m of list) g.add(new THREE.Mesh(core, m));
      return g;
    };
    const jobs: Promise<unknown>[] = [];
    renderer.setRenderTarget(target);
    jobs.push(renderer.compileAsync(scene, camera));
    if (composer) {
      const post = bloom as unknown as {
        materialHighPassFilter: THREE.Material;
        separableBlurMaterials: THREE.Material[];
        compositeMaterial: THREE.Material;
        blendMaterial: THREE.Material;
      };
      jobs.push(
        renderer.compileAsync(
          quads([
            post.materialHighPassFilter,
            ...post.separableBlurMaterials,
            post.compositeMaterial,
            post.blendMaterial,
          ]),
          camera,
        ),
      );
      renderer.setRenderTarget(null);
      screen.add(quads([grade.material]));
      jobs.push(renderer.compileAsync(screen, camera));
    }
    renderer.setRenderTarget(null);
    await Promise.all(jobs);
    if (!composer) await renderer.compileAsync(scene, camera);

    // Dokular ve geometriler: her turda tek nesne, küçücük bir kareye
    const tiny = new THREE.WebGLRenderTarget(8, 8);
    const parts: { o: THREE.Object3D; mask: number; culled: boolean }[] = [];
    scene.traverse((o) => {
      if (
        !(o as THREE.Mesh).isMesh &&
        !(o as THREE.Points).isPoints &&
        !('isSprite' in o)
      )
        return;
      parts.push({ o, mask: o.layers.mask, culled: o.frustumCulled });
      o.layers.mask = 0;
      o.frustumCulled = false;
    });
    for (const { o, mask } of parts) {
      o.layers.mask = mask;
      renderer.setRenderTarget(tiny);
      renderer.shadowMap.needsUpdate = o.castShadow;
      renderer.render(scene, camera);
      o.layers.mask = 0;
      await breathe();
    }
    for (const { o, mask, culled } of parts) {
      o.layers.mask = mask;
      o.frustumCulled = culled;
    }
    renderer.setRenderTarget(null);
    tiny.dispose();
    renderer.shadowMap.needsUpdate = true;
  };

  /** Ekran kartı verilen işi bitirene kadar bekler, sayfayı kilitlemez */
  const finished = async () => {
    const g = gl as WebGL2RenderingContext;
    const mark = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (!mark) return;
    g.flush();
    const until = performance.now() + 2000;
    while (performance.now() < until) {
      await new Promise((r) => setTimeout(r, 1));
      const s = g.clientWaitSync(mark, 0, 0);
      if (s !== g.TIMEOUT_EXPIRED) break;
    }
    g.deleteSync(mark);
  };

  /**
   * Kartı birkaç kareyle tartar; dizüstünde kart uykudan yavaş uyandığı için ortalama değil
   * en iyi kare sayılır. Yavaşsa sayfa takılarak değil, hafif düzeyde açılır */
  const weigh = async () => {
    update(0.016, true);
    draw();
    await finished();
    const until = performance.now() + 450;
    cost = Infinity;
    while (cost >= 13 && performance.now() < until) {
      const from = performance.now();
      draw();
      await finished();
      cost = Math.min(cost, performance.now() - from);
    }
    if (document.hidden || cost < 13) return;
    // Hafif düzey yükü yarıya yakın azaltır, gerisi çözünürlükten gelir
    const need = 13 / (cost * 0.6);
    const pick = SCALES.findIndex((s, i) => i > 0 && s * s <= need);
    setLevel(pick < 0 ? SCALES.length - 1 : pick);
  };

  const api: World = {
    onLight: null,
    onTree: null,
    onWeak: null,
    setView(next, seconds = 2.8) {
      for (const r of released) lightGroup.remove(r.node);
      released = [];
      if (flight) lightGroup.remove(flight.node);
      flight = null;
      flyLight.intensity = 0;
      progress = 0;
      if (next === view && shown < 0.01) return;
      trip.at.copy(pose.at);
      trip.to.copy(pose.to);
      trip.fov = pose.fov;
      trip.dur = Math.max(seconds, 0.001);
      trip.t = 0;
      shown = 0;
      view = next;
    },
    set(state, seconds = 1.6) {
      Object.assign(goal, state);
      goal.speed = seconds > 0 ? 2.6 / seconds : 1e6;
    },
    setPhase(p) {
      now.phase = goal.phase = p;
    },
    setProgress(p) {
      progress = p;
    },
    setLights(list) {
      const keep = new Map(orbs.map((o) => [o.id, o]));
      orbs = list.map((l, i) => {
        const old = keep.get(l.id);
        keep.delete(l.id);
        if (old) return Object.assign(old, { x: l.x, y: l.y });
        const node = makeOrb(!!l.bright);
        lightGroup.add(node);
        return {
          id: l.id,
          x: l.x,
          y: l.y,
          seed: i * 1.7,
          born: raf ? clock + 0.2 + i * 0.14 : -10,
          node,
        };
      });
      keep.forEach((o) => lightGroup.remove(o.node));
    },
    setGarden(trees, focus) {
      garden.set(trees, focus);
    },
    setLanterns(count, total, drift = false) {
      lanterns.set(count, total, drift);
    },
    release(x, y, tree) {
      const node = makeOrb(true);
      const from = house.localToWorld(new THREE.Vector3(0, 4.3, 5.1));
      if (tree) garden.each((id, light) => id === tree && from.copy(light));
      node.position.copy(from);
      lightGroup.add(node);
      return new Promise((done) => {
        flight = { node, from, x, y, start: clock, dur: 4.6, done };
      });
    },
    pointer(x, y) {
      mouseGoal.set(x, y);
    },
    ripple(x, y) {
      ray
        .set(x * 2 - 1, 1 - y * 2, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      if (ray.y > -0.02) return;
      const d = -camera.position.y / ray.y;
      const px = camera.position.x + ray.x * d;
      const pz = camera.position.z + ray.z * d;
      if (d > 90 || heightAt(px, pz) > 0) return;
      u.uRipples.value[rippleAt++ % RIPPLES].set(px, pz, clock);
    },
    resize,
    start() {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    stop() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
    still(time = 12) {
      clock = time - 0.016;
      shown = progress;
      goal.speed = 1e6;
      update(0.016, true);
      renderer.shadowMap.needsUpdate = true;
      draw();
    },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material].flat()) {
          if (!mat) continue;
          for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
          mat.dispose();
        }
      });
      for (const t of [
        grassMap,
        waterMap,
        depth,
        moonMap,
        needle,
        leaf,
        bark,
        atlas,
        glow,
      ])
        t.dispose();
      (water as unknown as { dispose(): void }).dispose();
      bloom.dispose();
      grade.dispose();
      composer?.dispose();
      target.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  await warmUp();
  await weigh();
  return api;
}
