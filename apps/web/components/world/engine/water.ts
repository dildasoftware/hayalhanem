import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { HAZE, RIPPLES, type Shared } from './shared';

/** Yansımaya girmeyen ince ayrıntılar bu katmanda durur */
export const DETAIL_LAYER = 1;

export function createWater(
  u: Shared,
  normals: THREE.Texture,
  depth: THREE.Texture,
  size: number,
) {
  normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
  const shader = {
    name: 'Gol',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
      uNormals: { value: null },
      uDepth: { value: null },
    },
    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix;varying vec4 vP;varying vec3 vW;
      void main(){vP=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse,uNormals,uDepth;uniform float uTime,uStars;uniform vec3 uKeyDir,uKey,uFog,uHorizon,uZenith,color;uniform vec3 uRipples[${RIPPLES}];
      varying vec4 vP;varying vec3 vW;
      ${HAZE}
      vec3 dalga(vec2 p){
        vec3 n=texture2D(uNormals,p/5.3+vec2(uTime*.021,uTime*.013)).xyz
              +texture2D(uNormals,p/9.7-vec2(uTime*.012,-uTime*.017)).xyz
              +texture2D(uNormals,p/27.+vec2(-uTime*.006,uTime*.008)).xyz*1.6
              +texture2D(uNormals,p/71.+vec2(uTime*.003,0.)).xyz*1.6;
        return n/5.2*2.-1.;
      }
      void main(){
        vec3 t=dalga(vW.xz);
        vec3 V=cameraPosition-vW;float D=length(V);V/=D;
        // Rüzgâr gölün bazı yerlerini kırıştırır, bazıları ayna kalır
        float ruzgar=.35+.65*smoothstep(.35,.7,texture2D(uNormals,vW.xz/210.+uTime*.0012).x);
        float s=ruzgar*mix(.34,.11,smoothstep(8.,120.,D));
        vec2 egim=t.xy*s;
        for(int i=0;i<${RIPPLES};i++){
          float yas=uTime-uRipples[i].z;
          if(yas<0.||yas>5.)continue;
          vec2 q=vW.xz-uRipples[i].xy;float r=length(q);float on=yas*1.5;
          float h=sin((r-on)*7.)*exp(-pow((r-on)*1.3,2.))*exp(-yas*.9)*smoothstep(0.,.3,yas+.12);
          egim+=q/max(r,.05)*h*.55;
        }
        vec3 N=normalize(vec3(egim.x,1.,egim.y));
        vec4 p=vP;p.xy+=vec2(N.x*.55,abs(N.z)*-1.05)*vP.w*mix(.42,.9,smoothstep(5.,90.,D))*.38;
        vec3 yansima=texture2DProj(tDiffuse,p).rgb;
        float f=.05+.95*pow(1.-max(dot(V,N),0.),3.6);
        // Gündüz su kendi rengini gösterir: açıkta derin mavi, kıyıda turkuaz
        float gun=smoothstep(.35,0.,uStars);
        float sig=texture2D(uDepth,vec2((vW.x+170.)/340.,(vW.z+190.)/230.)).r*smoothstep(45.,30.,abs(vW.z+15.)-20.);
        vec3 derin=mix(color*(uHorizon*.9+.02),mix(vec3(.004,.05,.085),vec3(.05,.21,.2),smoothstep(.0,.85,sig))*(uHorizon*.7+uKey*.16),gun);
        vec3 c=mix(derin,yansima*.94,clamp(f*1.08,0.,1.)*mix(1.,.86,gun));
        // Kıpırdayan suda gökten kopan mavi pırıltı
        c+=gun*uKey*.02*smoothstep(.55,.9,t.x*2.+t.y)*smoothstep(90.,6.,D);
        // Ayın göle düşen yolu
        vec3 H=normalize(uKeyDir+V);vec3 M=normalize(vec3(egim.x*1.9,1.,egim.y*1.9));
        c+=uKey*pow(max(dot(M,H),0.),420.)*1.5;
        gl_FragColor=vec4(haze(c,vW,uFog),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const water = new Reflector(new THREE.PlaneGeometry(1500, 700), {
    textureWidth: size,
    textureHeight: size,
    color: 0x0c2430,
    clipBias: 0.002,
    multisample: size > 512 ? 4 : 0,
    shader,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, -300);
  const m = water.material as THREE.ShaderMaterial;
  Object.assign(m.uniforms, u);
  m.uniforms.uNormals = { value: normals };
  m.uniforms.uDepth = { value: depth };
  // Yansıma sahneyi ikinci kez çizer; zayıf ekran kartında iki karede bir yenilenir
  const reflect = water.onBeforeRender;
  let turn = 0;
  let lite = false;
  water.onBeforeRender = (...a) => {
    if (!lite || turn++ % 2 === 0) reflect.apply(water, a);
  };
  water.renderOrder = 6;
  return {
    water,
    setLite(on: boolean) {
      if (on === lite) return;
      lite = on;
      const t = water.getRenderTarget();
      t.samples = on || size <= 512 ? 0 : 4;
      t.dispose();
      t.setSize(on ? size / 2 : size, on ? size / 2 : size);
    },
  };
}
