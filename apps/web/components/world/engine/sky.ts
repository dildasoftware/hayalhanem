import * as THREE from 'three';
import { NOISE, rng, type Shared } from './shared';

const POLE = new THREE.Vector3(-0.45, 0.66, -0.6).normalize();

export function createSky(u: Shared, moonMap: THREE.Texture, glow: THREE.Texture) {
  const group = new THREE.Group();

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1400, 48, 32),
    new THREE.ShaderMaterial({
      uniforms: u,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader:
        'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: /* glsl */ `
        varying vec3 vD;uniform float uHaze;uniform vec3 uZenith,uHorizon,uFog,uKeyDir,uKey;uniform float uTime,uStars,uGlow,uCloud,uPuff;
        ${NOISE}
        void main(){
          vec3 d=normalize(vD);float h=max(d.y,0.);
          vec3 c=mix(uHorizon,uZenith,pow(smoothstep(0.,.62,h),.6));
          float a=max(dot(d,uKeyDir),0.);
          c+=uKey*(pow(a,6.)*.05+pow(a,42.)*.16)*uGlow;
          // Samanyolu: eğik bir kuşak, içinde toz bulutları
          if(uStars>.01){
            vec3 eksen=normalize(vec3(.86,-.42,-.27));
            float b=dot(d,eksen);vec2 q=vec2(atan(d.x,-d.z),d.y)*3.2;
            float toz=fbm(q*2.1+7.);
            float kusak=exp(-b*b*26.)*smoothstep(.02,.35,h);
            c+=kusak*(vec3(.30,.36,.62)*pow(fbm(q*1.3),1.5)+vec3(.42,.3,.36)*pow(toz,3.))*uStars*1.05*smoothstep(.72,.35,toz*.9+.1);
          }
          // İnce yüksek bulutlar ay ışığını kenarından geçirir
          vec2 k=d.xz/(d.y+.16)*vec2(.9,1.5)+vec2(uTime*.006,0.);
          float f=fbm(k+fbm(k*1.7+uTime*.004)*.7);
          float bulut=smoothstep(.62-uCloud*.22,.92,f)*smoothstep(.015,.2,d.y);
          vec3 isik=mix(uHorizon,uZenith,.35)*1.15+uKey*(.05+pow(a,5.)*.42);
          c=mix(c,isik,bulut*.78);
          // Kümülüs: tepesi güneşte parlak, tabanı gökten mavi gölgeli yığınlar
          if(uPuff>.01&&d.y>.01){
            vec2 p=d.xz/(d.y+.2)*1.15+vec2(uTime*.0045,2.7);
            vec2 gun=normalize(uKeyDir.xz+1e-4);
            float buk=fbm(p*3.1+uTime*.003);
            float ac=fbm(p)*.72+buk*.34;
            float yer=smoothstep(.53,.7,ac);
            if(yer>.001){
              // Güneş yönündeki yoğunluk arttıkça o nokta gölgede kalır
              float ust=fbm(p+gun*.16)*.72+fbm((p+gun*.07)*3.1+uTime*.003)*.34;
              float isikli=clamp(.62+(ac-ust)*4.2,0.,1.);
              vec3 golge=mix(uZenith,uHorizon,.72)*.86+uKey*.045;
              vec3 parlak=uHorizon*.5+mix(vec3(dot(uKey,vec3(.33))),uKey,.55)*.27;
              vec3 yigin=mix(golge,parlak,isikli)*(1.-.16*smoothstep(.72,1.,ac));
              yigin+=uKey*pow(a,8.)*.25*(1.-smoothstep(.6,.8,ac));
              c=mix(c,yigin,yer*uPuff*smoothstep(.02,.14,d.y)*.96);
            }
          }
          c=mix(c,uFog,smoothstep(.09,-.01,d.y)*(.35+.5*min(uHaze,1.)));
          c+=(hash21(gl_FragCoord.xy)-.5)/255.;
          gl_FragColor=vec4(c,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  // En son: yalnızca önünde bir şey olmayan yerde bulut hesaplanır
  dome.renderOrder = 10;
  group.add(dome);

  const r = rng(77);
  const N = 5200;
  const pos = new Float32Array(N * 3);
  const info = new Float32Array(N * 3);
  const axis = new THREE.Vector3(0.86, -0.42, -0.27).normalize();
  const v = new THREE.Vector3();
  for (let i = 0; i < N; ) {
    v.set(r() * 2 - 1, r() * 0.98 + 0.02, r() * 2 - 1);
    if (v.length() > 1) continue;
    v.normalize();
    // Yıldızların yarısı kuşağa toplanır
    if (i % 2 && Math.abs(v.dot(axis)) > 0.22) continue;
    v.multiplyScalar(1300).toArray(pos, i * 3);
    // Parlaklık dağılımı gerçek gökteki gibi: çoğu sönük, birkaçı parlak
    info[i * 3] = 0.12 + Math.pow(r(), 9) * 1.5 + r() * 0.2;
    info[i * 3 + 1] = r() * 6.28;
    info[i * 3 + 2] = r();
    i++;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sg.setAttribute('aInfo', new THREE.BufferAttribute(info, 3));
  const stars = new THREE.Points(
    sg,
    new THREE.ShaderMaterial({
      uniforms: { ...u, uScale: { value: 1 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute vec3 aInfo;uniform float uTime,uStars,uScale;varying vec4 vC;
        void main(){
          float y=normalize((modelMatrix*vec4(position,0.)).xyz).y;
          float t=.78+.22*sin(uTime*(1.2+aInfo.z*2.6)+aInfo.y);
          float l=aInfo.x*mix(1.,t,smoothstep(.7,.05,y)*.8+.2)*smoothstep(.03,.22,y);
          vC=vec4(mix(vec3(.72,.82,1.),vec3(1.,.86,.7),step(.78,aInfo.z)),l*uStars);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=(1.5+min(aInfo.x,1.6)*2.6)*uScale;
        }`,
      fragmentShader: /* glsl */ `
        varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(vC.rgb*1.5,vC.a*pow(max(1.-d,0.),1.6)*1.4);
        #include <colorspace_fragment>
        }`,
    }),
  );
  stars.frustumCulled = false;
  group.add(stars);

  // Ay: gerçek yüzey dokusu, hicri güne göre aydınlanan küre
  moonMap.colorSpace = THREE.SRGBColorSpace;
  const moonUniforms = {
    map: { value: moonMap },
    uSun: { value: new THREE.Vector3(0, 0, 1) },
    uOpacity: { value: 1 },
  };
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(34, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: moonUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: /* glsl */ `
        uniform sampler2D map;uniform vec3 uSun;uniform float uOpacity;varying vec2 vUv;varying vec3 vN;
        void main(){
          float l=smoothstep(-.06,.32,dot(normalize(vN),uSun));
          vec3 t=texture2D(map,vUv).rgb;t=pow(t,vec3(1.15));
          gl_FragColor=vec4(t*vec3(1.,.95,.86)*(l*2.6+.012),uOpacity*max(l,.1));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }),
  );
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      color: 0x9db8ff,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      opacity: 0.4,
    }),
  );
  halo.scale.setScalar(420);
  group.add(halo, moon);

  // Arada bir kayan yıldız
  const meteor = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 1.6),
    new THREE.ShaderMaterial({
      uniforms: { uA: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      vertexShader:
        'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 vUv;uniform float uA;void main(){float k=pow(vUv.x,3.)*(1.-abs(vUv.y-.5)*2.);gl_FragColor=vec4(vec3(.9,.95,1.),k*uA);}',
    }),
  );
  group.add(meteor);

  return {
    group,
    stars,
    /** Gökyüzü kutup çevresinde döner */
    turn(angle: number) {
      stars.quaternion.setFromAxisAngle(POLE, angle);
    },
    setMoon(direction: THREE.Vector3, phase: number, opacity: number) {
      moon.position.copy(direction).multiplyScalar(1150);
      halo.position.copy(direction).multiplyScalar(1160);
      moon.lookAt(0, 0, 0);
      const a = phase * Math.PI * 2;
      // Dolunayda güneş izleyicinin arkasında, büyüyen ayda sağda
      moonUniforms.uSun.value.set(-Math.sin(a) * -1, 0.12, -Math.cos(a)).normalize();
      moonUniforms.uOpacity.value = opacity;
      moon.visible = halo.visible = opacity > 0.01;
      const lit = (1 - Math.cos(a)) / 2;
      halo.material.opacity = opacity * (0.1 + lit * 0.32);
    },
    tick(time: number) {
      const t = (time % 17) - 9;
      const on = t > 0 && t < 1.1;
      meteor.visible = on && u.uStars.value > 0.6;
      if (!on) return;
      const k = Math.floor(time / 17);
      const x = ((k * 37) % 60) * 9 - 260;
      meteor.position.set(x + t * 330, 560 - t * 120 - ((k * 13) % 7) * 16, -1000);
      meteor.rotation.z = -0.35;
      (meteor.material as THREE.ShaderMaterial).uniforms.uA.value =
        Math.sin((t / 1.1) * Math.PI) * 0.9;
    },
  };
}
