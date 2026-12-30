import * as THREE from 'three';
import { heightAt, HOUSE_AT, mountainAt } from './land';
import { breathe, HAZE, NOISE, rng, type Shared } from './shared';
import { DETAIL_LAYER } from './water';

export interface TreeModel {
  wood: THREE.BufferGeometry;
  leaves: THREE.BufferGeometry;
}

/** public/dunya/*.bin: sıkıştırılmış ağaç (bkz. CLAUDE.md, 3B dünya) */
export async function loadTree(url: string): Promise<TreeModel> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} yüklenemedi`);
  const buf = await res.arrayBuffer();
  const len = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, len)));
  const at = 4 + len;
  const [wood, leaves] = head.map(
    (h: {
      n: number;
      i: number;
      uv: number;
      p: number;
      q: number;
      u: number;
      x: number;
    }) => {
      const g = new THREE.BufferGeometry();
      const src = new Int16Array(buf, at + h.p, h.n * 4);
      const pos = new Float32Array(h.n * 3);
      const rawUv = new Uint16Array(buf, at + h.u, h.n * 2);
      const uv = new Float32Array(h.n * 2);
      for (let i = 0; i < h.n; i++) {
        for (let k = 0; k < 3; k++) pos[i * 3 + k] = src[i * 4 + k] / 32767;
        uv[i * 2] = (rawUv[i * 2] / 65535) * h.uv;
        uv[i * 2 + 1] = (rawUv[i * 2 + 1] / 65535) * h.uv;
      }
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setAttribute(
        'normal',
        new THREE.BufferAttribute(new Int8Array(buf, at + h.q, h.n * 4).slice(), 4, true),
      );
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, at + h.x, h.i), 1));
      return g;
    },
  );
  // Yaprak normalleri gövdeden dışa bakar: ışık ağacı tek bir kütle gibi sarar
  const p = leaves.attributes.position;
  const n = new Float32Array(p.count * 3);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++)
    v.set(p.getX(i), (p.getY(i) - 0.45) * 0.35 + 0.05, p.getZ(i))
      .normalize()
      .toArray(n, i * 3);
  leaves.setAttribute('normal', new THREE.BufferAttribute(n, 3));
  return { wood, leaves };
}

type Spot = { x: number; z: number; s: number; r: number };

/** Gövde ve yaprak malzemesi. "hayal" yaprağı örnek başına aBloom (0-1 çiçek) okur. */
export function treeMaterials(
  u: Shared,
  maps: { bark: THREE.Texture; leaf: THREE.Texture },
  kind: 'ladin' | 'hayal',
) {
  maps.leaf.colorSpace = maps.bark.colorSpace = THREE.SRGBColorSpace;
  maps.bark.wrapS = maps.bark.wrapT = THREE.RepeatWrapping;
  const bark = new THREE.MeshLambertMaterial({ map: maps.bark });
  const leaf = new THREE.MeshLambertMaterial({
    map: maps.leaf,
    alphaTest: 0.32,
    // Yaprak kenarı kırık değil yumuşak: saydamlık örnek sayısına çevrilir
    alphaToCoverage: true,
    side: THREE.DoubleSide,
  });
  // İki türün gölgelendiricisi farklı; three aynı işlevi görüp tek program üretmesin
  leaf.customProgramCacheKey = () => kind;
  leaf.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nuniform float uTime;varying vec3 vL;varying float vId;varying vec3 vWp;varying float vBloom;' +
          (kind === 'hayal' ? 'attribute float aBloom;' : ''),
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vBloom=${kind === 'hayal' ? 'aBloom' : '0.'};
        vL=position;vId=fract(sin(float(gl_VertexID/4)*12.9898)*43758.5453);
        vec3 kok=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
        float es=sin(uTime*.7+kok.x*.3)*.5+sin(uTime*1.9+kok.z+position.y*5.)*.25;
        transformed.x+=es*position.y*position.y*.022+sin(uTime*3.1+vId*40.)*.0022;
        transformed.y+=cos(uTime*2.6+vId*30.)*.002;
        vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nuniform float uSnow,uAutumn,uSpring,uTime;uniform vec3 uKey,uFog,uKeyDir;varying vec3 vL,vWp;varying float vId,vBloom;${NOISE}${HAZE}`,
      )
      .replace(
        '#include <map_fragment>',
        kind === 'ladin'
          ? `#include <map_fragment>
             diffuseColor.rgb*=vec3(.62,.86,.72)*(.62+vId*.5)*(.55+.6*smoothstep(.02,.2,length(vL.xz)));
             if(uSnow>.01){
               // Kar dal katlarının üstünde öbek öbek durur, aralarından iğneler görünür
               float igne=dot(diffuseColor.rgb,vec3(.4,.5,.1));
               vec2 q=vec2(atan(vL.x,vL.z)*2.6,vWp.y*1.15-length(vL.xz)*9.);
               float obek=vnoise(q*1.3)*.6+vnoise(q*3.7+vId*3.)*.4;
               float uc=smoothstep(.03,.2,length(vL.xz));
               float kar=uSnow*smoothstep(.42,.72,obek+igne*1.4)*(.35+.65*uc);
               diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.78,.9)*(.62+igne*3.2),kar*.72);
             }`
          : `#include <map_fragment>
             // Hayal ağacı kışın seyrelir ama hiç çıplak kalmaz
             if(vId<uSnow*.3*(1.-vBloom))discard;
             float ton=dot(diffuseColor.rgb,vec3(.4,.5,.1));
             vec3 guz=mix(vec3(1.,.3,.05),vec3(1.,.66,.12),fract(vId*7.))*ton*2.7;
             vec3 cicek=mix(vec3(.95,.45,.66),vec3(1.,.72,.84),fract(vId*5.))*(ton*2.6+.12);
             diffuseColor.rgb*=vec3(1.05,.95,.7);
             diffuseColor.rgb=mix(diffuseColor.rgb,guz,uAutumn);
             diffuseColor.rgb=mix(diffuseColor.rgb,cicek,max(uSpring*.9*step(.45,vId),vBloom*step(.12,vId)));
             diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.9,1.),uSnow*smoothstep(.55,1.,vId)*.6*(1.-vBloom));`,
      )
      // Arkadan görünen yaprak kararmasın
      .replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal=normalize(vNormal);',
      )
      .replace(
        '#include <opaque_fragment>',
        `vec3 bak=normalize(vWp-cameraPosition);
        // Gölgedeki yaprak da ışığın bir kısmını geçirir
        outgoingLight+=diffuseColor.rgb*uKey*.085;
        // Ay ışığı yaprağın içinden süzülür
        outgoingLight+=diffuseColor.rgb*uKey*pow(max(dot(bak,uKeyDir),0.),5.)*.5;
        // Gerçekleşen hayalin dallarında kandil gibi ışıklar
        outgoingLight+=vec3(2.6,1.25,.36)*vBloom*step(.955,fract(vId*17.))*(.7+.3*sin(uTime*2.+vId*60.));
        outgoingLight=haze(outgoingLight,vWp,uFog);
        #include <opaque_fragment>`,
      );
  };
  return { bark, leaf };
}

export function createTrees(
  u: Shared,
  model: TreeModel,
  maps: { bark: THREE.Texture; leaf: THREE.Texture },
  spots: Spot[],
) {
  const group = new THREE.Group();
  const { bark, leaf } = treeMaterials(u, maps, 'ladin');
  const M = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const [geo, mat] of [
    [model.wood, bark],
    [model.leaves, leaf],
  ] as const) {
    const mesh = new THREE.InstancedMesh(geo, mat, spots.length);
    spots.forEach((t, i) => {
      q.setFromAxisAngle(up, t.r);
      M.compose(
        new THREE.Vector3(t.x, heightAt(t.x, t.z) - 0.15, t.z),
        q,
        new THREE.Vector3(t.s, t.s, t.s),
      );
      mesh.setMatrixAt(i, M);
    });
    mesh.castShadow = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  }
  return group;
}

/** Evin çevresindeki ladinler: gölün manzarasını kapatmayacak yerlere */
export function spruceSpots(count: number): Spot[] {
  const r = rng(41);
  const out: Spot[] = [
    { x: 20.5, z: -26, s: 15, r: 0 },
    { x: 23.5, z: -20, s: 17.5, r: 1 },
    { x: 17, z: -29, s: 13, r: 2.2 },
    { x: 27, z: -27, s: 19, r: 4 },
    { x: 24, z: -13, s: 12, r: 3 },
  ];
  for (let guard = 0; out.length < count && guard < 4000; guard++) {
    const x = 19 + r() * 42;
    const z = -62 + r() * 60;
    if (heightAt(x, z) < 0.9) continue;
    if (Math.hypot(x - HOUSE_AT.x, z - HOUSE_AT.z) < 10) continue;
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 3.4)) continue;
    out.push({ x, z, s: 10 + r() * 10, r: r() * 6 });
  }
  return out.slice(0, count);
}

/** Karşı kıyının ve yamaçların ormanı: ağaç başına tek yüzey */
export function createForest(u: Shared, atlas: THREE.Texture, count: number) {
  atlas.colorSpace = THREE.SRGBColorSpace;
  const r = rng(63);
  const at: number[] = [];
  const info: number[] = [];
  for (let guard = 0; at.length < count * 3 && guard < count * 30; guard++) {
    const pick = r();
    let x: number;
    let z: number;
    let y: number;
    if (pick < 0.5) {
      x = (r() - 0.5) * 620;
      z = -112 - Math.pow(r(), 1.3) * 210;
      y =
        z < -160
          ? Math.max(mountainAt(x, z), Math.abs(x) < 168 ? heightAt(x, z) : 0)
          : heightAt(x, z);
      if (z >= -160 && Math.abs(x) > 168) continue;
    } else if (pick < 0.72) {
      x = -58 - r() * 108;
      z = -150 + r() * 150;
      y = heightAt(x, z);
    } else {
      x = 40 + r() * 126;
      z = -150 + r() * 140;
      y = heightAt(x, z);
    }
    if (y < 0.5 || y > 78) continue;
    // Caminin önü açık
    if (Math.abs(x - 10) < 11 && z > -122) continue;
    at.push(x, y - 0.4, z);
    info.push(9 + r() * 11, r(), r() < 0.5 ? 0 : 0.5);
  }
  const g = new THREE.InstancedBufferGeometry();
  const quad = new THREE.PlaneGeometry(0.5, 1).translate(0, 0.5, 0);
  g.index = quad.index;
  g.setAttribute('position', quad.attributes.position);
  g.setAttribute('uv', quad.attributes.uv);
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at), 3));
  g.setAttribute('aInfo', new THREE.InstancedBufferAttribute(new Float32Array(info), 3));
  g.instanceCount = at.length / 3;
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { ...u, map: { value: atlas } },
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      vertexShader: /* glsl */ `
        attribute vec3 aAt,aInfo;uniform float uTime;varying vec2 vUv;varying vec3 vW;varying float vS,vY,vYan;uniform vec3 uKeyDir;
        void main(){
          vec3 yon=normalize(vec3(cameraPosition.x-aAt.x,0.,cameraPosition.z-aAt.z));
          vec3 sag=vec3(yon.z,0.,-yon.x);
          float es=sin(uTime*.8+aAt.x*.2)*uv.y*uv.y*.012;
          vW=aAt+(sag*(position.x*1.25+es)+vec3(0.,position.y,0.))*aInfo.x;
          vUv=vec2(uv.x*.5+aInfo.z,uv.y);vS=aInfo.y;vY=uv.y;
          vYan=position.x*4.*dot(sag,uKeyDir)+dot(yon,uKeyDir)*.55;
          gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D map;uniform vec3 uKey,uAmbient,uFog,uKeyDir;uniform float uSnow,uAutumn;
        varying vec2 vUv;varying vec3 vW;varying float vS,vY,vYan;
        ${NOISE}${HAZE}
        void main(){
          vec4 t=texture2D(map,vUv);float kenar=smoothstep(.36,.36+max(fwidth(t.a),.08),t.a);if(kenar<=0.)discard;
          float l=dot(t.rgb,vec3(.33));
          vec3 c=t.rgb*vec3(.5,.74,.62)*(.6+vS*.6);
          c=mix(c,vec3(1.,.55,.14)*l*1.5,uAutumn*step(.72,vS));
          c=mix(c,vec3(.82,.89,1.),uSnow*smoothstep(.06,.2,l+(vnoise(vW.xy*1.7+vW.z)-.5)*.16)*.85);
          float yan=smoothstep(-.5,.9,vYan);
          vec3 isik=uAmbient*(.32+vY*.62)+uKey*(.05+(.1+.3*vY)*yan+.06*vY);
          gl_FragColor=vec4(haze(c*isik,vW,uFog),kenar);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  return mesh;
}

/** Rüzgârda dalgalanan otlar; kıyıda ve evin önünde */
export async function createGrass(u: Shared, count: number, gardenCount: number) {
  const r = rng(17);
  const at: number[] = [];
  const info: number[] = [];
  for (let guard = 0; at.length < count * 3 && guard < count * 8; guard++) {
    if (guard % 1024 === 0) await breathe();
    const near = r() < 0.74;
    const x = near ? -13 + r() * 34 : -4 + r() * 34;
    const z = near ? 3.5 + Math.pow(r(), 0.8) * 11.5 : -34 + r() * 26;
    const y = heightAt(x, z);
    if (y < 0.24 + r() * 0.3) continue;
    if (!near) {
      const dx = x - HOUSE_AT.x;
      const dz = z - HOUSE_AT.z;
      if (Math.hypot(dx, dz) < 5.6) continue;
    }
    at.push(x, y - 0.04, z);
    info.push(
      (near ? 0.3 : 0.26) + Math.pow(r(), 2.2) * (near ? 0.62 : 0.4),
      r() * 6.28,
      r(),
    );
  }
  // Hayal bahçesinin çayırı: ağaçların dibi görünsün diye daha kısa
  for (let n = 0, guard = 0; n < gardenCount && guard < gardenCount * 6; guard++) {
    if (guard % 1024 === 0) await breathe();
    const x = -35 + r() * 33;
    const z = -39 + r() * 22;
    const y = heightAt(x, z);
    if (y < 0.3 + r() * 0.25) continue;
    at.push(x, y - 0.04, z);
    info.push(0.16 + Math.pow(r(), 2.4) * 0.38, r() * 6.28, r());
    n++;
  }
  // Önce çiftler sonra tekler: yarısı çizilince her yer eşit seyrelir
  const total = at.length / 3;
  const mixed = (v: number[]) => {
    const out = new Float32Array(v.length);
    for (let i = 0; i < total; i++) {
      const from =
        (i < Math.ceil(total / 2) ? i * 2 : (i - Math.ceil(total / 2)) * 2 + 1) * 3;
      out.set([v[from], v[from + 1], v[from + 2]], i * 3);
    }
    return out;
  };
  const seg = 4;
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg;
    const w = 0.5 * (1 - Math.pow(t, 1.7));
    pos.push(-w, t, 0, w, t, 0);
    if (i < seg) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(mixed(at), 3));
  g.setAttribute('aInfo', new THREE.InstancedBufferAttribute(mixed(info), 3));
  g.instanceCount = total;
  const lampAt = { value: new THREE.Vector3() };
  const lampOn = { value: 1 };
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: { ...u, uLampAt: lampAt, uLampOn: lampOn },
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec3 aAt,aInfo;uniform float uTime,uSnow;varying float vT,vR;varying vec3 vW,vN;
        ${NOISE}
        void main(){
          // Kışın otların çoğu karın altında kalır, tek tük kuru sap çıkar
          float t=position.y;float h=aInfo.x*mix(1.,step(.8,fract(aInfo.z*7.31))*.85,uSnow);
          float c=cos(aInfo.y),s=sin(aInfo.y);
          vec3 sag=vec3(c,0.,s),on=vec3(-s,0.,c);
          // Rüzgâr dalga dalga geçer
          float dalga=vnoise(aAt.xz*.17+vec2(uTime*.55,uTime*.22));
          float es=(dalga-.35)*1.05+sin(uTime*2.3+aInfo.z*20.)*.07;
          float bend=t*t;
          vec3 p=sag*position.x*(.017+aInfo.z*.012)+vec3(0.,t*h,0.)+on*bend*h*(.22+aInfo.z*.42);
          p.x+=es*bend*h*.75;p.z+=es*bend*h*.2;p.y-=abs(es)*bend*h*.16;
          vW=aAt+p;vT=t;vR=aInfo.z;vN=normalize(on+vec3(0.,.6,0.));
          gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
          // Karın altında kalan ot hiç çizilmez; sıfır boylu üçgen parlak leke bırakıyordu
          if(h<.02)gl_Position=vec4(2.,2.,2.,1.);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uKey,uAmbient,uFog,uKeyDir,uLampAt;uniform float uSnow,uAutumn,uSpring,uLampOn;
        varying float vT,vR;varying vec3 vW,vN;
        ${NOISE}${HAZE}
        void main(){
          vec3 dip=vec3(.018,.032,.014),uc=mix(vec3(.11,.19,.05),vec3(.22,.24,.08),vR);
          uc=mix(uc,vec3(.36,.23,.07),uAutumn*.8);
          vec3 c=mix(dip,uc,vT);
          c=mix(c,mix(vec3(.13,.095,.05),vec3(.3,.24,.15),vT)*(.7+vR*.6),uSnow);
          c=mix(c,vec3(.75,.82,.92),uSnow*smoothstep(.72,1.,vT)*.55);
          vec3 V=normalize(vW-cameraPosition);
          float arka=pow(max(dot(V,uKeyDir),0.),3.);
          vec3 L=uAmbient*(.35+.75*vT)+uKey*(.16+.34*max(dot(vN,uKeyDir),0.)+arka*1.15*vT);
          float d=distance(vW,uLampAt);
          L+=vec3(1.,.5,.17)*uLampOn*5.5/(1.+d*d*.32);
          gl_FragColor=vec4(haze(c*L,vW,uFog),1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.layers.set(DETAIL_LAYER);
  /** Zayıf ekran kartında otun yarısı çizilir */
  const thin = (on: boolean) => {
    g.instanceCount = on ? Math.ceil(total / 2) : total;
  };
  return { mesh, lampAt, lampOn, thin };
}

/** Baharda otların arasında laleler ve papatyalar */
export function createFlowers(u: Shared, count: number) {
  const r = rng(29);
  const at: number[] = [];
  const col: number[] = [];
  const C = [0xc8203c, 0xc8203c, 0xf2b53a, 0xf3a9bd, 0xf4efe4].map(
    (c) => new THREE.Color(c),
  );
  for (let guard = 0; at.length < count * 4 && guard < 9000; guard++) {
    const pick = r();
    const x = pick < 0.45 ? -10 + r() * 26 : pick < 0.65 ? r() * 26 : -32 + r() * 28;
    const z =
      pick < 0.45 ? 5.5 + r() * 7.5 : pick < 0.65 ? -13 + r() * 6 : -36 + r() * 17;
    const y = heightAt(x, z);
    if (y < 0.4) continue;
    at.push(x, y, z, 0.36 + r() * 0.3);
    C[Math.floor(r() * C.length)].toArray(col, col.length);
  }
  const petals: number[] = [];
  const add = (a: number[], b: number[], c: number[]) => petals.push(...a, ...b, ...c);
  // Lale: birbirine kapanan altı taç yaprak, y ekseninde sap
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const w = 0.62;
    const p = (ang: number, rad: number, y: number) => [
      Math.cos(ang) * rad,
      y,
      Math.sin(ang) * rad,
    ];
    const base = [0, 0, 0];
    const l = p(a - w, 0.052, 0.055);
    const m = p(a + w, 0.052, 0.055);
    const tip = p(a, 0.036, 0.135);
    add(base, l, m);
    add(l, tip, m);
  }
  const g = new THREE.InstancedBufferGeometry();
  const stem = [-0.006, 0, 0, 0.006, 0, 0, 0, -1, 0].map((v) => v);
  g.setAttribute('position', new THREE.Float32BufferAttribute([...petals, ...stem], 3));
  g.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(new Float32Array(col), 3));
  g.instanceCount = at.length / 4;
  const mesh = new THREE.Mesh(
    g,
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        attribute vec4 aAt;attribute vec3 aCol;uniform float uTime,uSpring;varying vec3 vC;varying float vY;
        ${NOISE}
        void main(){
          float k=smoothstep(0.,1.,uSpring);
          float es=(vnoise(aAt.xz*.17+vec2(uTime*.55,uTime*.22))-.35)*.2;
          vec3 p=position;
          if(p.y<-.5){p=vec3(0.,-aAt.w*k,0.);vC=vec3(.06,.12,.03);}else{p*=k;vC=position.z==0.&&abs(position.x)<.007?vec3(.06,.12,.03):aCol;p.x+=es;}
          vY=position.y;
          gl_Position=projectionMatrix*viewMatrix*vec4(aAt.xyz+vec3(0.,aAt.w*k,0.)+p,1.);
        }`,
      fragmentShader: /* glsl */ `
        varying vec3 vC;varying float vY;uniform vec3 uKey,uAmbient;
        void main(){gl_FragColor=vec4(vC*(uAmbient*1.1+uKey*.42)*(.55+max(vY,0.)*5.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.layers.set(DETAIL_LAYER);
  return mesh;
}
