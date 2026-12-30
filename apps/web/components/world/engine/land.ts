import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { breathe, HAZE, lerp, NOISE, noise, rng, smooth, type Shared } from './shared';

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

/** Hücre gürültüsü: x taşın kenarına uzaklık, y taşın rengi */
const PEBBLE = /* glsl */ `
float vKar=0.;
vec3 cakilTasi(vec2 p){
  vec2 i=floor(p),f=fract(p);float a=8.,b=8.,id=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 g=vec2(x,y);float h=hash21(i+g);
    vec2 r=g+vec2(h,fract(h*57.3))*.8-f;float d=dot(r,r);
    if(d<a){b=a;a=d;id=h;}else if(d<b)b=d;
  }
  return vec3(sqrt(b)-sqrt(a),id,a);
}
`;

const LAND_COLOR = /* glsl */ `
  float yukseklik=vDunya.y;
  float leke=fbm(vDunya.xz*.22);
  vec3 taban=diffuseColor.rgb*mix(vec3(.62,.78,.42),vec3(.95,.9,.55),leke);
  taban=mix(taban,taban*vec3(1.5,.92,.5),uAutumn*.7);
  // Kıyı: ıslak, renk renk çakıl
  float kiyi=smoothstep(.62,.16,yukseklik+(leke-.5)*.4);
  if(kiyi>.01){
    vec3 cakil=vec3(.12,.105,.09)*(.6+leke);
    float yakin=smoothstep(60.,14.,distance(vDunya,cameraPosition));
    if(yakin>.01){
      // İki boy yuvarlak taş, aralarında ıslak kum
      vec3 t=cakilTasi(vDunya.xz*4.1+leke*2.),k=cakilTasi(vDunya.xz*11.+7.);
      float iri=smoothstep(.2,.09,t.z)*step(.35,t.y),ufak=smoothstep(.26,.1,k.z);
      vec3 r1=mix(vec3(.26,.23,.2),vec3(.16,.18,.2),fract(t.y*9.))*(.6+fract(t.y*31.)*.75);
      vec3 r2=mix(vec3(.23,.2,.17),vec3(.17,.18,.19),fract(k.y*9.))*(.5+fract(k.y*31.)*.7);
      vec3 zemin=mix(cakil*.55,r2*(1.12-k.z*2.4),ufak);
      cakil=mix(cakil,mix(zemin,r1*(1.18-t.z*2.6),iri),yakin);
    }
    taban=mix(taban,cakil*mix(.45,1.,smoothstep(.02,.22,yukseklik)),kiyi);
  }
  float kar=uSnow*smoothstep(.16,.42,yukseklik+(leke-.5)*.5)*smoothstep(.55,.85,vEgim);
  vKar=kar;
  diffuseColor.rgb=mix(taban,vec3(.8,.86,.95),kar);
`;

export async function createLand(u: Shared, grass: THREE.Texture, detail: number) {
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
  for (let i = 0; i < p.count; i++) {
    p.setY(i, heightAt(p.getX(i), p.getZ(i)));
    if (i % 1024 === 0) await breathe();
  }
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
        `#include <common>\nvarying vec3 vDunya;varying float vEgim;uniform float uSnow,uAutumn;uniform vec3 uFog,uKey,uKeyDir;${NOISE}${HAZE}${PEBBLE}`,
      )
      .replace('#include <map_fragment>', `#include <map_fragment>\n${LAND_COLOR}`)
      // Rüzgârın karda bıraktığı yumuşak dalgalar
      .replace(
        '#include <normal_fragment_maps>',
        `if(vKar>.01){
          vec2 q=vDunya.xz*vec2(.55,1.1);float o=fbm(q);
          vec2 eg=vec2(fbm(q+vec2(.12,0.))-o,fbm(q+vec2(0.,.12))-o)*-2.1*vKar;
          normal=normalize(normal+(viewMatrix*vec4(eg.x,0.,eg.y,0.)).xyz);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `if(vKar>.3){
          // Bakış değiştikçe yanıp sönen kar kristalleri
          vec3 bak=cameraPosition-vDunya;float uz=length(bak);
          vec2 h=floor(vDunya.xz*38.);float r=hash21(h);
          float an=fract(r*91.+dot(bak/uz,vec3(13.,7.,11.)));
          outgoingLight+=uKey*step(.985,r)*smoothstep(.82,1.,an)*smoothstep(26.,5.,uz)*.8;
        }
        outgoingLight=haze(outgoingLight,vDunya,uFog);
        #include <opaque_fragment>`,
      );
  };
  const land = new THREE.Mesh(g, mat);
  land.receiveShadow = true;
  // Pahalı yüzeyler en sona: önlerindeki ev, ağaç ve ot bittiğinde görünen yerleri boyanır
  land.renderOrder = 5;
  group.add(land);

  const m = new THREE.PlaneGeometry(
    1500,
    700,
    Math.round(300 * detail),
    Math.round(150 * detail),
  );
  m.rotateX(-Math.PI / 2).translate(0, 0, -500);
  const q = m.attributes.position;
  for (let i = 0; i < q.count; i++) {
    q.setY(i, mountainAt(q.getX(i), q.getZ(i)));
    if (i % 1024 === 0) await breathe();
  }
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
          // Yamaçlardaki oluklar: gürültünün eğimi yüzeyi kırıştırır
          vec2 p=vW.xz*.021+vW.y*vec2(.006,.004);float o=fbm(p);
          vec2 eg=vec2(fbm(p+vec2(.05,0.))-o,fbm(p+vec2(0.,.05))-o)*15.;
          vec3 N=normalize(vN+vec3(k-.5,0.,n-.5)*.45-vec3(eg.x,0.,eg.y));
          vec3 kaya=mix(vec3(.12,.12,.135),vec3(.27,.25,.24),k);
          vec3 orman=vec3(.035,.062,.045)*(.6+k);
          vec3 c=mix(orman,kaya,smoothstep(38.,78.,vW.y+(n-.5)*46.));
          float hat=mix(74.,10.,uSnow);
          float kar=smoothstep(hat,hat+26.,vW.y+(n-.5)*44.)*smoothstep(.5,.74,N.y+k*.16);
          c=mix(c,vec3(.8,.87,.97),kar);
          // Işık arkadan gelirse sırtlar okunsun diye sarmalı, yandan gelirse keskin
          float yan=dot(N,uKeyDir),sar=smoothstep(.3,-.3,uKeyDir.z);
          float l=mix(max(yan,0.)*.62,pow(max(yan*.62+.38,0.),2.)*.9,sar);
          gl_FragColor=vec4(haze(c*(uKey*l+uAmbient*(.42+.4*N.y)),vW,uFog),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  mountains.renderOrder = 7;
  group.add(mountains);
  return group;
}

/** Suyun kıyıya yaklaştıkça sığlaştığını bilmesi için yükseklik haritası (x: -170..170, z: -190..40) */
export async function depthMap(): Promise<THREE.DataTexture> {
  const w = 256;
  const h = 176;
  const data = new Uint8Array(w * h);
  for (let j = 0; j < h; j++) {
    await breathe();
    for (let i = 0; i < w; i++) {
      const y = heightAt(-170 + (i / (w - 1)) * 340, -190 + (j / (h - 1)) * 230);
      data[j * w + i] = Math.round(255 * Math.min(1, Math.max(0, (y + 1.4) / 1.4)));
    }
  }
  const t = new THREE.DataTexture(data, w, h, THREE.RedFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

/** Kıyıya yarı gömülü kayalar; kışın üstleri karlı */
export function createRocks(u: Shared, count: number) {
  const r = rng(97);
  // Ortak köşeler birleşsin ki yüzey köşeli değil, sudan aşınmış görünsün
  const ball = new THREE.IcosahedronGeometry(1, 3);
  ball.deleteAttribute('uv');
  ball.deleteAttribute('normal');
  const geo = mergeVertices(ball, 1e-3);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    // İri biçim, kırık yüzler ve ince pürüz üst üste
    const wide = noise(x * 1.3 + 4 + y, z * 1.3 + 9 - y * 0.7);
    const crack = Math.abs(noise(x * 2.7 + 11 - y * 1.9, z * 2.7 + 3 + y * 1.3) - 0.5);
    const fine = noise(x * 6 + y * 4, z * 6 - y * 5) - 0.5;
    const k = 0.66 + 0.5 * wide + 0.42 * Math.min(crack, 0.26) + fine * 0.09;
    p.setXYZ(i, x * k, y * k * 0.72, z * k);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x8d8a86, roughness: 0.92 });
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vDunya;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvDunya=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nvarying vec3 vDunya;uniform float uSnow;uniform vec3 uFog;${NOISE}${HAZE}`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `vec3 dn=inverseTransformDirection(normal,viewMatrix);
        float d1=fbm(vDunya.xz*2.3+vDunya.y*1.7),d2=vnoise(vDunya.xz*9.+vDunya.y*7.);
        diffuseColor.rgb*=.45+d1*.8+d2*.25;
        vec3 kb=vDunya*7.;float b0=fbm(kb.xz+kb.y);
        normal=normalize(normal+(viewMatrix*vec4(vec3(fbm(kb.xz+kb.y+vec2(.2,0.))-b0,0.,fbm(kb.xz+kb.y+vec2(0.,.2))-b0)*-2.2,0.)).xyz);
        // Su çizgisi koyu ve yosunlu
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.4,.3),smoothstep(.28,.02,vDunya.y));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.95),uSnow*smoothstep(.45,.72,dn.y+d1*.25)*smoothstep(.1,.3,vDunya.y));`,
      )
      .replace(
        '#include <opaque_fragment>',
        'outgoingLight=haze(outgoingLight,vDunya,uFog);\n#include <opaque_fragment>',
      );
  };
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  let n = 0;
  for (let guard = 0; n < count && guard < 60000; guard++) {
    const x = -38 + r() * 74;
    const z = -46 + r() * 54;
    const y = heightAt(x, z);
    if (y < -0.35 || y > 0.42) continue;
    // Çoğu küçük, birkaçı iri; iskelenin önü açık
    if (Math.hypot(x - 5, z + 9) < 5) continue;
    // Kameranın dibindekiler manzarayı kapatmasın
    const s = (0.13 + Math.pow(r(), 4) * 0.5) * (z > -1 ? 0.6 : 1);
    q.setFromEuler(e.set((r() - 0.5) * 0.5, r() * 6.28, (r() - 0.5) * 0.5));
    m.compose(
      new THREE.Vector3(x, Math.max(y, -0.12) + s * 0.12, z),
      q,
      new THREE.Vector3(s * (0.8 + r() * 0.6), s, s * (0.8 + r() * 0.5)),
    );
    mesh.setMatrixAt(n++, m);
  }
  mesh.count = n;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}
