import * as THREE from 'three';
import { rng, type Shared } from './shared';
import { DETAIL_LAYER } from './water';

const BOX = new THREE.Vector3(34, 15, 34);

/** Havada uçuşanlar: kar, taç yaprak, güz yaprağı ve ateş böceği aynı bulutta */
export function createAir(u: Shared, count: number) {
  const r = rng(3);
  const pos = new Float32Array(count * 3);
  const info = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = r() * BOX.x;
    pos[i * 3 + 1] = r() * BOX.y;
    pos[i * 3 + 2] = r() * BOX.z;
    info.set([r(), r(), r(), r()], i * 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const own = {
    uScale: { value: 1 },
    uSummer: { value: 0 },
  };
  const make = (vertex: string, fragment: string, blending: THREE.Blending) => {
    const m = new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        uniforms: { ...u, ...own },
        transparent: true,
        depthWrite: false,
        blending,
        vertexShader: /* glsl */ `
          attribute vec4 aInfo;uniform float uTime,uScale,uSnow,uSpring,uAutumn,uSummer;varying vec4 vI;varying float vA;
          const vec3 K=vec3(34.,15.,34.);
          void main(){vec3 p=position;vI=aInfo;float boy=1.;${vertex}
            vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;
            gl_PointSize=boy*uScale*380./max(-v.z,.6);
            vA*=smoothstep(.7,2.4,-v.z);
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uKey,uAmbient;uniform float uTime,uSpring;varying vec4 vI;varying float vA;
          void main(){vec2 c=gl_PointCoord-.5;if(vA<.01)discard;${fragment}
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`,
      }),
    );
    m.frustumCulled = false;
    m.layers.set(DETAIL_LAYER);
    return m;
  };
  // Kutu kamerayla birlikte sarar; tanecikler hiç bitmez
  const wrap =
    'vec3 o=vec3(cameraPosition.x-17.,-.2,cameraPosition.z-30.);p=o+mod(p-o,K);';
  const snow = make(
    `p.y-=uTime*(.55+aInfo.x*.6);p.x+=uTime*.25+sin(uTime*.8+aInfo.y*6.28)*.4;p.z+=cos(uTime*.6+aInfo.z*6.28)*.3;${wrap}
     boy=.022+aInfo.w*.034;vA=uSnow;`,
    'float d=length(c)*2.;gl_FragColor=vec4((uAmbient*1.3+uKey*.35+.05),pow(max(1.-d,0.),1.3)*.95*vA);',
    THREE.NormalBlending,
  );
  const leaves = make(
    `p.y-=uTime*(.3+aInfo.x*.35);p.x+=uTime*.5+sin(uTime*1.3+aInfo.y*6.28)*.8;p.z+=cos(uTime+aInfo.z*6.28)*.6;${wrap}
     boy=mix(.075,.11,uAutumn)*(.7+aInfo.w*.6);vA=max(uSpring,uAutumn)*step(aInfo.z,.17);`,
    `float a=uTime*(1.+vI.x*2.)+vI.y*6.28;vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*c;
     q.x/=.35+.65*abs(sin(uTime*1.7+vI.z*6.28));
     float e=1.-smoothstep(.3,.36,length(vec2(q.x*1.9,q.y)));if(e<.05)discard;
     vec3 k=mix(mix(vec3(.75,.24,.04),vec3(.85,.5,.07),vI.w),vec3(.95,.6,.72),step(.5,uSpring));
     gl_FragColor=vec4(k*(uAmbient*1.1+uKey*.5),e*vA);`,
    THREE.NormalBlending,
  );
  const fireflies = make(
    `vec3 o=vec3(-12.,.35,-24.);p=o+vec3(p.x*1.15,p.y*.16,p.z*1.05);
     p.x+=sin(uTime*.37+aInfo.x*20.)*1.2+sin(uTime*1.1+aInfo.y*9.)*.2;p.y+=sin(uTime*.53+aInfo.z*20.)*.45;p.z+=cos(uTime*.31+aInfo.w*20.)*1.2;
     boy=.1;vA=max(uSummer,uSpring*.35)*step(aInfo.z,.07)*pow(max(sin(uTime*(.7+aInfo.x)+aInfo.y*6.28),0.),2.);`,
    'float d=length(c)*2.;float k=pow(max(1.-d,0.),2.6);gl_FragColor=vec4(vec3(1.,.86,.32)*k*2.4+vec3(1.)*smoothstep(.16,.05,d)*2.,vA*k);',
    THREE.AdditiveBlending,
  );
  const group = new THREE.Group();
  group.add(snow, leaves, fireflies);
  return {
    group,
    own,
    update() {
      snow.visible = u.uSnow.value > 0.02;
      leaves.visible = Math.max(u.uSpring.value, u.uAutumn.value) > 0.02;
      fireflies.visible =
        Math.max(own.uSummer.value, u.uSpring.value) > 0.02 && u.uStars.value > 0.2;
    },
  };
}

/** Gölün üstünde sürüklenen sis yığınları */
export function createMist(u: Shared, glow: THREE.Texture) {
  const group = new THREE.Group();
  const r = rng(51);
  const mats: THREE.SpriteMaterial[] = [];
  for (let i = 0; i < 16; i++) {
    const m = new THREE.SpriteMaterial({
      map: glow,
      transparent: true,
      depthWrite: false,
    });
    const s = new THREE.Sprite(m);
    s.position.set(-130 + r() * 230, 1.5 + r() * 2.5, -50 - r() * 80);
    s.scale.set(60 + r() * 60, 7 + r() * 8, 1);
    s.userData = { x: s.position.x, v: 0.25 + r() * 0.5, o: 0.16 + r() * 0.2 };
    s.layers.set(DETAIL_LAYER);
    mats.push(m);
    group.add(s);
  }
  return {
    group,
    tick(t: number) {
      group.children.forEach((s, i) => {
        s.position.x = ((s.userData.x + t * s.userData.v + 160) % 320) - 160;
        const edge = 1 - Math.pow(Math.abs(s.position.x) / 160, 3);
        mats[i].color.copy(u.uFog.value).multiplyScalar(1.35);
        mats[i].opacity = s.userData.o * edge;
      });
    },
  };
}
