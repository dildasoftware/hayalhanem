import * as THREE from 'three';
import { HAZE, lerp, NOISE, noise, smooth, type Shared } from './shared';

export const HOUSE_AT = { x: 12, z: -18 };

const fbm = (x: number, y: number, n: number) => {
  let a = 0.5;
  let s = 0;
  for (let i = 0; i < n; i++) {
    s += a * noise(x, y);
    x = x * 2.03 + 17;
    y = y * 2.03 + 9;
    a *= 0.5;
  }
  return s;
};

/** Göl çevresinin yüksekliği (metre). Sıfırın altı su. */
export function heightAt(x: number, z: number): number {
  const n = noise(x * 0.16, z * 0.16) - 0.5;
  const fine = (noise(x * 0.7, z * 0.7) - 0.5) * 0.18;
  const bank = lerp(-1.4, 1.05, smooth(1.5, 13, z + n * 5 + x * 0.06));
  const e = Math.hypot((x - 16) / 15, (z + 20) / 11.5) + n * 0.22;
  const cape = lerp(-1.4, 1.5, smooth(1.08, 0.72, e));
  const right = lerp(-1.4, 26, smooth(17, 120, x - Math.abs(z + 14) * 0.12 + n * 8));
  const left = lerp(-1.4, 20, smooth(58, 130, -x + n * 14));
  const far = lerp(-1.4, 14, smooth(118, 185, -z + n * 16));
  // Caminin durduğu küçük burun
  const spit = lerp(-1.4, 1, smooth(16, 9, Math.hypot(x - 9, z + 113)));
  // Hayal bahçesinin çayırı
  const g = Math.hypot((x + 17) / 17, (z + 28) / 11) + n * 0.16;
  const meadow = lerp(-1.4, 1.05, smooth(1.06, 0.78, g));
  const h = Math.max(bank, cape, right, left, far, spit, meadow);
  // Evin oturduğu yer düz
  const flat = smooth(8.5, 5.5, Math.hypot(x - HOUSE_AT.x, z - HOUSE_AT.z));
  return lerp(h + (h > 0 ? fine + n * 0.35 : 0), 1.42, flat);
}

/** Karşı kıyının ardındaki dağlar */
export function mountainAt(x: number, z: number): number {
  const d = -z;
  // Büyük sırtlar geniş, ayrıntı küçük: diken diken değil, aşınmış dağlar
  const wide = 1 - Math.abs(2 * noise(x * 0.0042 + 5.3, d * 0.0046 + 2.2) - 1);
  const mid = 1 - Math.abs(2 * noise(x * 0.0105 + 1.7, d * 0.0112 + 8.1) - 1);
  const fine = fbm(x * 0.028 + 4, d * 0.028 + 3, 4);
  const side = 62 + 95 * smooth(90, 460, Math.abs(x + 10));
  const rise = smooth(150, 480, d) * (0.8 + 0.5 * smooth(480, 820, d));
  return (
    6 + rise * side * (0.3 + 0.52 * wide * wide + 0.34 * mid * (0.4 + wide) + 0.3 * fine)
  );
}

const LAND_COLOR = /* glsl */ `
  float yukseklik=vDunya.y;
  float leke=fbm(vDunya.xz*.22);
  vec3 taban=diffuseColor.rgb*mix(vec3(.62,.78,.42),vec3(.95,.9,.55),leke);
  taban=mix(taban,taban*vec3(1.5,.92,.5),uAutumn*.7);
  float kiyi=smoothstep(.75,.12,yukseklik+(leke-.5)*.5);
  taban=mix(taban,vec3(.115,.1,.085)*(.6+leke),kiyi);
  float kar=uSnow*smoothstep(.12,.5,yukseklik+(leke-.5)*.6)*smoothstep(.55,.85,vEgim);
  diffuseColor.rgb=mix(taban,vec3(.82,.88,.98),kar);
`;

export function createLand(u: Shared, grass: THREE.Texture, detail: number) {
  const group = new THREE.Group();

  grass.wrapS = grass.wrapT = THREE.RepeatWrapping;
  grass.colorSpace = THREE.SRGBColorSpace;
  grass.repeat.set(110, 75);
  grass.anisotropy = 8;

  const g = new THREE.PlaneGeometry(
    340,
    230,
    Math.round(250 * detail),
    Math.round(190 * detail),
  );
  g.rotateX(-Math.PI / 2).translate(0, 0, -75);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, heightAt(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ map: grass, roughness: 0.95 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vDunya;varying float vEgim;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvDunya=(modelMatrix*vec4(position,1.)).xyz;vEgim=normal.y;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vDunya;varying float vEgim;uniform float uSnow,uAutumn;uniform vec3 uFog;${NOISE}${HAZE}`,
      )
      .replace('#include <map_fragment>', `#include <map_fragment>\n${LAND_COLOR}`)
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight=haze(outgoingLight,vDunya,uFog);\n#include <opaque_fragment>',
      );
  };
  const land = new THREE.Mesh(g, mat);
  land.receiveShadow = true;
  group.add(land);

  const m = new THREE.PlaneGeometry(
    1500,
    700,
    Math.round(300 * detail),
    Math.round(150 * detail),
  );
  m.rotateX(-Math.PI / 2).translate(0, 0, -500);
  const q = m.attributes.position;
  for (let i = 0; i < q.count; i++) q.setY(i, mountainAt(q.getX(i), q.getZ(i)));
  m.computeVertexNormals();
  const mountains = new THREE.Mesh(
    m,
    new THREE.ShaderMaterial({
      uniforms: u,
      vertexShader:
        'varying vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
      fragmentShader: /* glsl */ `
        varying vec3 vW,vN;uniform vec3 uKeyDir,uKey,uAmbient,uFog;uniform float uSnow;
        ${NOISE}${HAZE}
        void main(){
          float n=fbm(vW.xz*.045),k=fbm(vW.xz*.16+vW.y*.05);
          vec3 N=normalize(vN+vec3(k-.5,0.,n-.5)*.75);
          vec3 kaya=mix(vec3(.13,.13,.14),vec3(.25,.24,.24),k);
          vec3 orman=vec3(.035,.06,.045)*(.6+k);
          vec3 c=mix(orman,kaya,smoothstep(38.,78.,vW.y+(n-.5)*46.));
          float hat=mix(74.,10.,uSnow);
          float kar=smoothstep(hat,hat+26.,vW.y+(n-.5)*44.)*smoothstep(.36,.68,N.y+k*.12);
          c=mix(c,vec3(.8,.87,.97),kar);
          // Işık arkadan gelse de sırtlar okunsun diye yarım sarmalı aydınlatma
          float l=max(dot(N,uKeyDir)*.62+.38,0.);
          gl_FragColor=vec4(haze(c*(uKey*l*l*.9+uAmbient*(.55+.45*N.y)),vW,uFog),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  group.add(mountains);
  return group;
}
