import * as THREE from 'three';

/** Suda aynı anda yaşayabilen halka sayısı */
export const RIPPLES = 8;

/** Bütün dünyanın ortak ayarları: aynı nesneler her malzemeye bağlanır, bir yerden değişir. */
export const createUniforms = () => ({
  uTime: { value: 0 },
  uSnow: { value: 0 },
  uSpring: { value: 0 },
  uAutumn: { value: 0 },
  uKeyDir: { value: new THREE.Vector3(0.2, 0.4, -1).normalize() },
  uKey: { value: new THREE.Color() },
  uAmbient: { value: new THREE.Color() },
  uFog: { value: new THREE.Color() },
  uZenith: { value: new THREE.Color() },
  uHorizon: { value: new THREE.Color() },
  uGlow: { value: 1 },
  uStars: { value: 1 },
  uCloud: { value: 0.5 },
  uHaze: { value: 1 },
  uPuff: { value: 0 },
  /** x, z ve doğduğu an */
  uRipples: {
    value: Array.from({ length: RIPPLES }, () => new THREE.Vector3(0, 0, -99)),
  },
});
export type Shared = ReturnType<typeof createUniforms>;

export const NOISE = /* glsl */ `
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vnoise(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;

/** Uzaklık sisi ve göl üstünde yatan alçak pus */
export const HAZE = /* glsl */ `
uniform float uHaze;
vec3 haze(vec3 col, vec3 wp, vec3 fogColor){
  float d=distance(wp,cameraPosition);
  float far=1.-exp(-d*d*.0000034*uHaze);
  float low=exp(-max(wp.y,0.)/9.)*smoothstep(45.,230.,d)*.72*uHaze;
  return mix(col,fogColor,clamp(max(far,low),0.,1.));
}
`;

let rested = 0;
/** Uzun kurulum işleri arada tarayıcıya söz verir; sayfa o sırada kaymaya ve tıklanmaya devam eder */
export async function breathe(): Promise<void> {
  if (performance.now() - rested < 8) return;
  await new Promise<void>((done) => {
    // setTimeout değil: arka plandaki sekmede saniyede bire düşer
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      done();
    };
    port2.postMessage(0);
  });
  rested = performance.now();
}

const fract = (v: number) => v - Math.floor(v);
const hash = (x: number, y: number) =>
  fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453);
export function noise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const s = (t: number) => t * t * (3 - 2 * t);
  const u = s(x - i);
  const v = s(y - j);
  const a = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * u;
  const b = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * u;
  return a + (b - a) * v;
}
export const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Tekrarlanabilir rastgelelik: dünya her açılışta aynı yerdir */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function canvasTexture(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
  srgb = true,
) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d')!);
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

/** Yumuşak ışık lekesi; haleler, sis ve ateş böcekleri aynı dokuyu kullanır */
export const glowTexture = () =>
  canvasTexture(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.15, 'rgba(255,255,255,.55)');
    g.addColorStop(0.4, 'rgba(255,255,255,.16)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
