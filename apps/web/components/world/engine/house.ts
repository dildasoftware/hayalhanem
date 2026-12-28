import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { canvasTexture, rng, type Shared } from './shared';

/** Kar, evin ve iskelenin yukarı bakan yüzlerine yağar */
export function snowy<T extends THREE.MeshStandardMaterial>(mat: T, u: Shared): T {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uSnow = u.uSnow;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying float vUst;')
      .replace(
        '#include <beginnormal_vertex>',
        `#include <beginnormal_vertex>
        #ifdef USE_INSTANCING
          vUst=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal).y;
        #else
          vUst=normalize(mat3(modelMatrix)*objectNormal).y;
        #endif`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying float vUst;uniform float uSnow;',
      )
      .replace(
        '#include <map_fragment>',
        '#include <map_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,1.),uSnow*smoothstep(.45,.7,vUst));',
      );
  };
  return mat;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number) => {
  const g = new THREE.BoxGeometry(w, h, d);
  // Doku her yüzde metreye göre tekrarlansın
  const uv = g.attributes.uv;
  const n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const ax = Math.abs(n.getX(i)) > 0.5;
    const ay = Math.abs(n.getY(i)) > 0.5;
    uv.setXY(i, uv.getX(i) * (ax ? d : w), uv.getY(i) * (ay ? d : h));
  }
  return g.translate(x, y, z);
};

function stone() {
  return canvasTexture(512, 512, (c) => {
    const r = rng(5);
    c.fillStyle = '#4b463f';
    c.fillRect(0, 0, 512, 512);
    for (let row = 0; row < 8; row++)
      for (let x = -40 - r() * 40; x < 512; ) {
        const w = 60 + r() * 70;
        const l = 38 + r() * 22;
        c.fillStyle = `hsl(${30 + r() * 14} ${6 + r() * 8}% ${l}%)`;
        c.beginPath();
        c.roundRect(x + 3, row * 64 + 3, w - 6, 57, 12 + r() * 8);
        c.fill();
        for (let k = 0; k < 60; k++) {
          c.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,250,240'},${r() * 0.12})`;
          c.fillRect(
            x + 5 + r() * (w - 14),
            row * 64 + 6 + r() * 48,
            2 + r() * 7,
            1 + r() * 4,
          );
        }
        x += w;
      }
  });
}
function planks(hue = 26, light = 25) {
  return canvasTexture(512, 512, (c) => {
    const r = rng(11 + light);
    for (let i = 0; i < 6; i++) {
      const y = i * 85.4;
      c.fillStyle = `hsl(${hue} ${30 + r() * 8}% ${light + r() * 8}%)`;
      c.fillRect(0, y, 512, 86);
      for (let k = 0; k < 46; k++) {
        c.strokeStyle = `rgba(20,8,0,${0.05 + r() * 0.16})`;
        c.lineWidth = 0.6 + r() * 1.6;
        const yy = y + r() * 84;
        c.beginPath();
        c.moveTo(0, yy);
        c.bezierCurveTo(170, yy + r() * 9 - 4, 340, yy + r() * 9 - 4, 512, yy);
        c.stroke();
      }
      c.fillStyle = 'rgba(0,0,0,.6)';
      c.fillRect(0, y, 512, 3);
    }
  });
}
function tiles() {
  return canvasTexture(256, 256, (c) => {
    const r = rng(21);
    c.fillStyle = '#4a1c12';
    c.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 6; row++)
      for (let i = 0; i < 8; i++) {
        const x = i * 32;
        const y = row * 42.7;
        const g = c.createLinearGradient(x, 0, x + 32, 0);
        const l = 27 + r() * 13;
        const h = 9 + r() * 9;
        g.addColorStop(0, `hsl(${h} 50% ${l * 0.45}%)`);
        g.addColorStop(0.5, `hsl(${h} 54% ${l * 1.25}%)`);
        g.addColorStop(1, `hsl(${h} 50% ${l * 0.4}%)`);
        c.fillStyle = g;
        c.beginPath();
        c.roundRect(x + 1, y, 30, 44, [0, 0, 12, 12]);
        c.fill();
        c.fillStyle = 'rgba(0,0,0,.35)';
        c.fillRect(x, y, 32, 5);
      }
  });
}
function plaster() {
  return canvasTexture(256, 256, (c) => {
    const r = rng(31);
    c.fillStyle = '#cfc3ad';
    c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1400; i++) {
      c.fillStyle = `rgba(${r() < 0.55 ? '80,60,40' : '255,250,240'},${r() * 0.07})`;
      c.beginPath();
      c.arc(r() * 256, r() * 256, 1 + r() * 15, 0, 7);
      c.fill();
    }
  });
}
/** İçeriden aydınlanan pencere: tül, saksı, çıtalar */
function windowGlow() {
  return canvasTexture(128, 192, (c) => {
    const g = c.createRadialGradient(64, 84, 6, 64, 96, 120);
    g.addColorStop(0, '#fff0c4');
    g.addColorStop(0.35, '#ffc667');
    g.addColorStop(1, '#b3591c');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 192);
    for (const s of [0, 1])
      for (let i = 0; i < 6; i++) {
        c.fillStyle = `rgba(255,236,200,${0.26 - i * 0.03})`;
        c.fillRect(s ? 128 - i * 7 - 7 : i * 7, 0, 5, 192);
      }
    c.fillStyle = '#4a1d08';
    c.fillRect(82, 158, 20, 34);
    c.beginPath();
    c.arc(92, 146, 17, 0, 7);
    c.fill();
    c.fillStyle = '#2a140a';
    c.fillRect(60, 0, 8, 192);
    c.fillRect(0, 60, 128, 7);
    c.fillRect(0, 124, 128, 7);
  });
}

export function createHouse(u: Shared) {
  const house = new THREE.Group();
  const add = (gs: THREE.BufferGeometry[], mat: THREE.Material, shadow = true) => {
    const m = new THREE.Mesh(mergeGeometries(gs), mat);
    m.castShadow = m.receiveShadow = shadow;
    house.add(m);
    return m;
  };
  const std = (
    map: THREE.Texture,
    k: number,
    o: THREE.MeshStandardMaterialParameters = {},
  ) => {
    map.repeat.set(k, k);
    return snowy(
      new THREE.MeshStandardMaterial({
        map,
        bumpMap: map,
        bumpScale: 2.2,
        roughness: 0.88,
        ...o,
      }),
      u,
    );
  };
  const wood = std(planks(24, 17), 0.5);
  const wall = std(plaster(), 0.32);
  const roofMat = std(tiles(), 0.5);

  // Taş zemin kat, dışarı taşan ahşap üst kat ve cumba
  add([box(8, 3, 6.4, 0, 1.2, 0), box(9, 0.5, 7.4, 0, 0, 0)], std(stone(), 0.42));
  add([box(9, 2.9, 7.4, 0, 4.25, 0), box(3.4, 2.9, 1.1, 0, 4.25, 4.2)], wall);

  const timber: THREE.BufferGeometry[] = [];
  const beam = (w: number, h: number, d: number, x: number, y: number, z: number) =>
    timber.push(box(w, h, d, x, y, z));
  for (const y of [2.82, 5.72]) {
    beam(9.24, 0.2, 7.64, 0, y, 0);
    beam(3.62, 0.2, 1.3, 0, y, 4.22);
  }
  for (const x of [-4.52, 4.52])
    for (const z of [-3.72, 3.72]) beam(0.24, 3, 0.24, x, 4.25, z);
  for (const x of [-1.72, 1.72]) beam(0.2, 3, 0.2, x, 4.25, 4.72);
  for (const x of [-3, 3]) beam(0.16, 2.8, 0.1, x, 4.25, 3.74);
  for (const z of [-1.3, 1.3])
    for (const x of [-4.54, 4.54]) beam(0.1, 2.8, 0.16, x, 4.25, z);
  // Taşmayı tutan eliböğründeler
  for (const x of [-4, -2.4, 2.4, 4]) {
    const g = box(0.16, 1.2, 0.16, 0, 0, 0);
    g.rotateX(0.75).translate(x, 2.4, 3.45);
    timber.push(g);
  }
  for (const x of [-1.4, 1.4]) {
    const g = box(0.18, 1.9, 0.18, 0, 0, 0);
    g.rotateX(0.85).translate(x, 2.2, 3.95);
    timber.push(g);
  }

  // Pencereler: çerçeve, kanat ve ışık
  const glass: THREE.BufferGeometry[] = [];
  const shutters: THREE.BufferGeometry[] = [];
  const win = (
    x: number,
    y: number,
    z: number,
    rot: number,
    w = 0.86,
    h = 1.5,
    kapak = true,
  ) => {
    const m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z);
    glass.push(new THREE.PlaneGeometry(w, h).translate(0, 0, 0.05).applyMatrix4(m));
    for (const s of [-1, 1]) {
      timber.push(box(0.1, h + 0.2, 0.16, (s * (w + 0.1)) / 2, 0, 0.05).applyMatrix4(m));
      timber.push(box(w + 0.32, 0.1, 0.2, 0, (s * (h + 0.1)) / 2, 0.05).applyMatrix4(m));
      if (kapak)
        shutters.push(
          box(w / 2, h, 0.06, 0, 0, 0)
            .rotateY(s * -0.25)
            .translate(s * (w * 0.78 + 0.06), 0, 0.12)
            .applyMatrix4(m),
        );
    }
  };
  for (const x of [-3.75, -2.35, 2.35, 3.75]) win(x, 4.2, 3.72, 0, 0.72, 1.5, false);
  for (const x of [-0.95, 0, 0.95]) win(x, 4.25, 4.77, 0, 0.7, 1.7, false);
  for (const z of [-2.4, 0, 2.4]) {
    win(-4.52, 4.2, z, -Math.PI / 2, 0.8);
    win(4.52, 4.2, z, Math.PI / 2, 0.8);
  }
  for (const x of [-2.6, 2.6]) win(x, 1.55, 3.22, 0, 0.8, 1.1);
  win(-4.02, 1.55, 0.6, -Math.PI / 2, 0.8, 1.1);
  add(timber, wood);
  add(shutters, std(planks(172, 17), 0.8));
  // Kapı
  add([box(1.3, 2.2, 0.14, 0, 1.2, 3.24)], std(planks(18, 14), 0.9));
  add(
    [box(2, 0.22, 1.1, 0, 0.12, 3.9), box(2.6, 0.2, 1.8, 0, -0.06, 4.1)],
    std(stone(), 0.6),
  );

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x111418,
    emissive: 0xffffff,
    emissiveMap: windowGlow(),
    emissiveIntensity: 2,
    roughness: 0.25,
  });
  add(glass, glassMat, false);

  // Kırma çatı: geniş saçaklı dört yüz
  const hip = (w: number, d: number, h: number, ridge: number, y: number, z: number) => {
    const a = [-w / 2, 0, d / 2];
    const b = [w / 2, 0, d / 2];
    const c = [w / 2, 0, -d / 2];
    const e = [-w / 2, 0, -d / 2];
    const l = [-ridge / 2, h, 0];
    const r = [ridge / 2, h, 0];
    const faces = [
      [a, b, r],
      [a, r, l],
      [c, e, l],
      [c, l, r],
      [b, c, r],
      [e, a, l],
    ];
    const g = new THREE.BufferGeometry();
    const pos: number[] = [];
    const uv: number[] = [];
    const slope = Math.hypot(h, d / 2) / h;
    faces.forEach((f, i) =>
      f.forEach((p) => {
        pos.push(p[0], p[1] + y, p[2] + z);
        uv.push(i < 4 ? p[0] : p[2], p[1] * slope);
      }),
    );
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  };
  roofMat.side = THREE.DoubleSide;
  add([hip(11.4, 9.8, 2.7, 3.4, 5.72, 0), hip(4.7, 4.6, 1.35, 1.1, 5.76, 3.6)], roofMat);
  add([box(11.3, 0.14, 9.7, 0, 5.74, 0), box(4.6, 0.14, 4.5, 0, 5.78, 3.6)], wood);
  add(
    [box(0.8, 2.6, 0.8, -2.5, 7.9, -1), box(1.05, 0.2, 1.05, -2.5, 9.2, -1)],
    std(stone(), 0.9),
  );

  // Pencereden bahçeye dökülen ışık
  const lamps = [
    [0, 3.4, 7.2, 60],
    [-7.6, 3.6, 1, 34],
  ].map(([x, y, z, i]) => {
    const l = new THREE.PointLight(0xffa04a, i, 22, 1.9);
    l.position.set(x, y, z);
    l.userData.base = i;
    house.add(l);
    return l;
  });
  return { house, glassMat, lamps, wood };
}

/** Eve uzanan iskele, ucunda fener ve bağlı kayık */
export function createDock(u: Shared, wood: THREE.Material, glow: THREE.Texture) {
  const dock = new THREE.Group();
  const r = rng(9);
  const parts: THREE.BufferGeometry[] = [];
  const L = 13;
  for (let i = 0; i < L / 0.34; i++)
    parts.push(
      box(
        1.9 + r() * 0.12,
        0.08,
        0.3,
        (r() - 0.5) * 0.06,
        0.62 + (r() - 0.5) * 0.02,
        i * 0.34,
      ).rotateY((r() - 0.5) * 0.02),
    );
  for (let z = 0.4; z < L; z += 2.4)
    for (const x of [-0.92, 0.92]) {
      const h = 2.7 + r() * 0.3;
      parts.push(
        new THREE.CylinderGeometry(0.1, 0.12, h, 8).translate(x, 0.95 - h / 2, z),
      );
    }
  parts.push(
    new THREE.CylinderGeometry(0.07, 0.09, 2.5, 8).translate(0.92, 1.8, L - 0.5),
  );
  parts.push(box(0.6, 0.07, 0.07, 0.66, 2.98, L - 0.5));
  const m = new THREE.Mesh(
    mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))),
    wood,
  );
  m.castShadow = m.receiveShadow = true;
  dock.add(m);

  const lamp = new THREE.Group();
  lamp.position.set(0.42, 2.94, L - 0.5);
  const iron = new THREE.MeshStandardMaterial({
    color: 0x15130f,
    roughness: 0.6,
    metalness: 0.7,
  });
  const body = [
    new THREE.CylinderGeometry(0.05, 0.17, 0.12, 6).translate(0, -0.16, 0),
    new THREE.CylinderGeometry(0.15, 0.15, 0.04, 6).translate(0, -0.56, 0),
    ...[0, 1, 2].map((i) =>
      new THREE.CylinderGeometry(0.01, 0.01, 0.4, 4).translate(
        Math.cos(i * 2.09) * 0.13,
        -0.38,
        Math.sin(i * 2.09) * 0.13,
      ),
    ),
  ];
  lamp.add(new THREE.Mesh(mergeGeometries(body), iron));
  const flame = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 12, 12).scale(1, 1.6, 1).translate(0, -0.4, 0),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5, 2) }),
  );
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      color: 0xff9a3c,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0.55,
    }),
  );
  halo.position.y = -0.4;
  halo.scale.setScalar(2.6);
  const light = new THREE.PointLight(0xffa04a, 16, 14, 1.8);
  light.position.y = -0.4;
  lamp.add(flame, halo, light);
  dock.add(lamp);

  // Kayık: başa ve kıça doğru daralan tekne kabuğu
  const S = 22;
  const R = 10;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= S; i++) {
    const t = i / S;
    const k = Math.pow(Math.sin(Math.PI * (0.06 + t * 0.88)), 0.62);
    const lift = Math.pow(Math.abs(t - 0.5) * 2, 3) * 0.3;
    for (let j = 0; j <= R; j++) {
      const a = (j / R) * Math.PI;
      pos.push(
        -Math.cos(a) * 0.72 * k,
        0.42 + lift - Math.pow(Math.sin(a), 0.7) * 0.52 * k,
        (t - 0.5) * 3.9,
      );
      uv.push(t * 4, j / 5);
    }
  }
  for (let i = 0; i < S; i++)
    for (let j = 0; j < R; j++) {
      const a = i * (R + 1) + j;
      idx.push(a, a + 1, a + R + 1, a + 1, a + R + 2, a + R + 1);
    }
  const hull = new THREE.BufferGeometry();
  hull.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  hull.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  hull.setIndex(idx);
  hull.computeVertexNormals();
  const boat = new THREE.Group();
  const paint = planks(20, 26);
  boat.add(
    new THREE.Mesh(
      hull,
      new THREE.MeshStandardMaterial({
        map: paint,
        roughness: 0.7,
        side: THREE.DoubleSide,
      }),
    ),
    new THREE.Mesh(
      mergeGeometries([
        box(1.25, 0.05, 0.3, 0, 0.3, 0.5),
        box(1.15, 0.05, 0.3, 0, 0.3, -0.7),
      ]),
      wood,
    ),
  );
  boat.position.set(-2.1, 0, L - 3.4);
  boat.rotation.y = 0.16;
  dock.add(boat);
  return {
    dock,
    lamp,
    light,
    boat,
    /** Fener gündüz sönük durur */
    glow(on: number) {
      flame.visible = on > 0.03;
      halo.material.opacity = 0.55 * on;
    },
  };
}

/** Karşı kıyıda ışığı yanan küçük cami */
export function createMosque(glow: THREE.Texture) {
  const g = new THREE.Group();
  const walls = new THREE.MeshStandardMaterial({ color: 0xb9ab94, roughness: 0.9 });
  const lead = new THREE.MeshStandardMaterial({ color: 0x5d6a78, roughness: 0.6 });
  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.5, 0.6) });
  const add = (geo: THREE.BufferGeometry[], m: THREE.Material) =>
    g.add(new THREE.Mesh(mergeGeometries(geo.map((x) => x.toNonIndexed())), m));
  add(
    [
      new THREE.BoxGeometry(9, 5.5, 9).translate(0, 2.7, 0),
      new THREE.CylinderGeometry(3.9, 4, 1.4, 20).translate(0, 6, 0),
      new THREE.CylinderGeometry(0.85, 0.95, 15, 12).translate(6.6, 7, 1),
      new THREE.CylinderGeometry(1.3, 1, 0.5, 12).translate(6.6, 13, 1),
      new THREE.CylinderGeometry(0.62, 0.62, 3, 12).translate(6.6, 15, 1),
    ],
    walls,
  );
  add(
    [
      new THREE.SphereGeometry(3.9, 24, 12, 0, 6.3, 0, Math.PI / 2).translate(0, 6.6, 0),
      new THREE.ConeGeometry(0.85, 4, 12).translate(6.6, 18.4, 1),
    ],
    lead,
  );
  add(
    [
      ...[-2.7, 0, 2.7].map((x) =>
        new THREE.BoxGeometry(0.8, 2.1, 0.1).translate(x, 2.4, 4.55),
      ),
      new THREE.CylinderGeometry(1.34, 1.34, 0.16, 12).translate(6.6, 13.45, 1),
    ],
    lit,
  );
  const halos: THREE.SpriteMaterial[] = [];
  for (const [x, y, s] of [
    [6.6, 13.6, 9],
    [0, 2.6, 15],
  ]) {
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        color: 0xffa650,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.4,
      }),
    );
    halo.position.set(x, y, 5);
    halo.scale.setScalar(s);
    halos.push(halo.material);
    g.add(halo);
  }
  g.position.set(7, 0.6, -112);
  g.rotation.y = 0.2;
  const warm = lit.color.clone();
  const day = new THREE.Color(0x39332c);
  return {
    mosque: g,
    /** Gündüz pencereleri söner */
    light(on: number) {
      lit.color.copy(day).lerp(warm, on);
      for (const h of halos) h.opacity = 0.4 * on;
    },
  };
}
