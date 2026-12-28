import * as THREE from 'three';

/**
 * Filmdeki gibi son renk ayarı: doygunluk, yumuşak karşıtlık, ışıkta sıcak gölgede serin
 * ton ve kenarlarda hafif kararma. OutputPass'ten sonra, ekran renginde çalışır.
 */
export const GRADE = {
  name: 'Renk',
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    /** x doygunluk, y karşıtlık, z sıcaklık */
    uGrade: { value: new THREE.Vector3(1, 1, 0) },
  },
  vertexShader:
    'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;uniform vec3 uGrade;varying vec2 vUv;
    void main(){
      vec3 c=texture2D(tDiffuse,vUv).rgb;
      float l=dot(c,vec3(.2126,.7152,.0722));
      // Zaten doygun renkler korunur, soluklar canlanır
      float s=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
      c=mix(vec3(l),c,1.+(uGrade.x-1.)*(1.5-s));
      c=(c-.5)*uGrade.y+.5;
      c+=uGrade.z*mix(vec3(-.018,-.002,.03),vec3(.03,.012,-.022),smoothstep(.15,.85,l));
      vec2 q=vUv-.5;c*=1.-dot(q,q)*.22;
      gl_FragColor=vec4(clamp(c,0.,1.),1.);
    }`,
};
