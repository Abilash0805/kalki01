import * as THREE from 'three';
import type { MotionLevel } from '@/lib/motionLevel';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, easeInOut, easeOut, lerp, release, span } from './stage';

/**
 * Architect's model of a residential layout that builds itself: bare land, then a
 * road and marked plots, then foundations and frames, then finished villas.
 * Everything is a function of one number, so it can be scrubbed by scroll in either
 * direction: 0..1 builds the layout, and 1..END is the finale, in which night falls
 * and the camera comes down to a front door that opens.
 */

export const END = 1.45;
/** Where the model stops when calm: night has fallen, and the camera has not moved in. */
export const CALM_END = 1.2;

type Mode = 'rise' | 'pop' | 'drop' | 'growX' | 'fadeOut';
interface Part {
  obj: THREE.Object3D;
  from: number;
  to: number;
  mode: Mode;
  y: number;
  /** Progress after which the part is hidden inside something else and is skipped. */
  until: number;
}

const backOut = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);

/** Small deterministic random generator, so the model is the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface PlotScene {
  setProgress: (p: number) => void;
  setActive: (active: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

/** `focus` is the part of the canvas the model should be centred in and fit inside. */
export function createPlotScene(canvas: HTMLCanvasElement, focus: HTMLElement, initial = 0, level: MotionLevel = 'full'): PlotScene {
  const calm = level === 'calm';
  const still = level === 'still';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false; // redrawn only when something that casts one has moved
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 200);

  const sky = new THREE.HemisphereLight('#ffffff', '#8c9a78', 1.7);
  scene.add(sky);
  const sun = new THREE.DirectionalLight('#fff0d2', 3.4);
  sun.position.set(-13, 19, 9);
  sun.castShadow = true;
  const small = window.innerWidth < 768;
  sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 13, bottom: -13, near: 1, far: 50 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  scene.add(sun);

  const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const M = {
    soil: mat('#a9794f'),
    grass: mat('#8fae5d'),
    lawn: mat('#7ba34e'),
    road: mat('#59605e'),
    paint: mat('#f7f5ea'),
    kerb: mat('#efeee6'),
    stone: mat('#e3b234'),
    concrete: mat('#c9cbc4'),
    white: mat('#fbfaf5'),
    sand: mat('#d9c3a0'),
    clay: mat('#b8694a'),
    slate: mat('#8b9a96'),
    wall: mat('#ebe6da'),
    timber: mat('#9a6237'),
    dark: mat('#38413d'),
    glass: mat('#35505a', { roughness: 0.15, metalness: 0.4, emissive: new THREE.Color('#ffb950'), emissiveIntensity: 0 }),
    trunk: mat('#7d5a3c'),
    leaf: mat('#4d7f41'),
    leaf2: mat('#6b9a48'),
    flower: mat('#d0487f'),
    crane: mat('#e3a91f'),
    lamp: mat('#fff3d0', { emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0 }),
    inside: new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false }),
    red: mat('#b3261e', { roughness: 0.35 }),
    silver: mat('#dfe4e6', { roughness: 0.35 }),
  };

  const geometries = new Set<THREE.BufferGeometry>();
  const geo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.add(g);
    return g;
  };
  const unit = geo(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  const parts: Part[] = [];
  const flat = new Set<THREE.Material>([M.inside, M.lamp, M.red, M.silver, M.glass, M.kerb, M.stone, M.paint, M.lawn, M.timber, M.road]);

  /** Box standing on y; origin at its base so it can grow upward. */
  const box = (parent: THREE.Object3D, m: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const inner = new THREE.Mesh(unit, m);
    inner.scale.set(w, h, d);
    inner.receiveShadow = true;
    inner.castShadow = !flat.has(m); // thin trim casts no visible shadow; skipping it halves the draw calls
    const g = new THREE.Group();
    g.add(inner);
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const animate = (obj: THREE.Object3D, from: number, to: number, mode: Mode, until = 2) => {
    parts.push({ obj, from, to, mode, until, y: obj.position.y });
    return obj;
  };

  const world = new THREE.Group();
  scene.add(world);

  /* ── The land ── */
  const W = 21;
  const D = 13.6;
  const soil = new THREE.Mesh(geo(new RoundedBoxGeometry(W, 1.1, D, 4, 0.35)), M.soil);
  soil.position.y = -0.62;
  soil.castShadow = soil.receiveShadow = true;
  const turf = new THREE.Mesh(geo(new RoundedBoxGeometry(W, 0.34, D, 4, 0.16)), M.grass);
  turf.position.y = -0.17;
  turf.receiveShadow = true;
  world.add(soil, turf);

  const shadowPlane = new THREE.Mesh(geo(new THREE.PlaneGeometry(80, 80)), new THREE.ShadowMaterial({ opacity: 0.14 }));
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.18;
  shadowPlane.receiveShadow = true;
  world.add(shadowPlane);

  const rnd = seeded(11);
  const blob = geo(new THREE.IcosahedronGeometry(1, 2));
  const trunkGeo = geo(new THREE.CylinderGeometry(0.05, 0.08, 1, 7).translate(0, 0.5, 0));

  const tree = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, M.trunk);
    trunk.scale.set(s, 0.8 * s, s);
    trunk.castShadow = true;
    g.add(trunk);
    for (const [dx, dy, dz, r] of [[0, 1.12, 0, 0.5], [0.28, 0.92, 0.12, 0.34], [-0.26, 0.96, -0.1, 0.36]]) {
      const b = new THREE.Mesh(blob, rnd() > 0.45 ? M.leaf : M.leaf2);
      b.position.set(dx * s, dy * s, dz * s);
      b.scale.setScalar(r * s);
      b.castShadow = b.receiveShadow = true;
      g.add(b);
    }
    g.position.set(x, 0, z);
    world.add(g);
    return g;
  };
  const frond = geo(new THREE.ConeGeometry(0.13, 1.15, 4).rotateX(Math.PI / 2).translate(0, 0, 0.55));
  const palm = (x: number, z: number, s: number) => {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(trunkGeo, M.trunk);
    trunk.scale.set(1.1 * s, 2.5 * s, 1.1 * s);
    trunk.castShadow = true;
    g.add(trunk);
    for (let i = 0; i < 9; i++) {
      const f = new THREE.Mesh(frond, i % 2 ? M.leaf : M.leaf2);
      f.position.y = 2.5 * s;
      f.scale.set(s, 0.35 * s, s);
      f.rotation.order = 'YXZ';
      f.rotation.set(0.15 + (i % 3) * 0.22, (i / 9) * Math.PI * 2, 0);
      f.castShadow = true;
      g.add(f);
    }
    g.position.set(x, 0, z);
    world.add(g);
    return g;
  };

  // Palms and trees that stay for good, at the edges of the site
  palm(-9.6, -5.9, 1.05);
  palm(-8.8, -6.2, 0.8);
  palm(9.5, -5.8, 1);
  tree(9.7, 5.9, 0.85);
  tree(-9.7, 6, 0.8);
  // Scrub that is cleared when the layout is marked out
  for (let i = 0; i < 46; i++) {
    const b = new THREE.Mesh(blob, rnd() > 0.5 ? M.leaf2 : M.leaf);
    const s = 0.12 + rnd() * 0.24;
    b.scale.set(s * 1.3, s, s * 1.2);
    b.position.set((rnd() - 0.5) * (W - 3), s * 0.35, (rnd() - 0.5) * (D - 3));
    b.castShadow = true;
    world.add(b);
    const at = 0.14 + ((b.position.x + W / 2) / W) * 0.12;
    const g = new THREE.Group();
    world.add(g);
    g.add(b);
    animate(g, at, at + 0.05, 'fadeOut');
  }

  /* ── The layout ── */
  const road = box(world, M.road, W - 0.5, 0.05, 1.7, -(W - 0.5) / 2, 0, 0);
  road.children[0].position.x = (W - 0.5) / 2;
  animate(road, 0.16, 0.32, 'growX');
  for (const z of [-0.98, 0.98]) {
    const k = box(world, M.kerb, W - 0.5, 0.11, 0.2, -(W - 0.5) / 2, 0, z);
    k.children[0].position.x = (W - 0.5) / 2;
    animate(k, 0.18, 0.34, 'growX');
  }
  for (let i = 0; i < 12; i++) animate(box(world, M.paint, 0.75, 0.02, 0.07, -9.2 + i * 1.68, 0.05, 0), 0.26 + i * 0.006, 0.31 + i * 0.006, 'pop');

  const PW = 3.7;
  const PD = 4.6;
  const plots: { x: number; z: number; dir: number; i: number }[] = [];
  for (let c = 0; c < 5; c++) for (const dir of [-1, 1]) plots.push({ x: (c - 2) * 3.95, z: dir * 3.65, dir, i: plots.length });

  plots.forEach(({ x, z, i }) => {
    const t0 = 0.27 + i * 0.011;
    animate(box(world, M.lawn, PW, 0.05, PD, x, 0, z), t0, t0 + 0.05, 'pop');
    for (const s of [-1, 1]) {
      animate(box(world, M.kerb, PW, 0.12, 0.07, x, 0, z + (s * PD) / 2), t0 + 0.02, t0 + 0.07, 'pop');
      animate(box(world, M.kerb, 0.07, 0.12, PD, x + (s * PW) / 2, 0, z), t0 + 0.02, t0 + 0.07, 'pop');
      for (const q of [-1, 1]) animate(box(world, M.stone, 0.17, 0.42, 0.17, x + (s * PW) / 2, 0, z + (q * PD) / 2), t0 + 0.04, t0 + 0.09, 'drop');
    }
  });

  /* ── Foundations, frames and villas ── */
  const HOME = 4; // the villa in the middle of the far row
  let frontDoor: THREE.Object3D | null = null;
  const villa = (x: number, z: number, dir: number, i: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0.05, z + dir * 0.35);
    g.rotation.y = dir < 0 ? 0 : Math.PI; // front faces the road
    world.add(g);
    const flip = i % 4 < 2 ? 1 : -1;
    const f0 = 0.46 + ((i * 7) % 10) * 0.012; // foundation
    const h0 = 0.7 + ((i * 3) % 10) * 0.014; // finished house
    const upper = [M.white, M.sand, M.white, M.clay, M.slate][(i * 2 + (i > 4 ? 1 : 0)) % 5];
    const w = 2.75;
    const d = 2.7;

    animate(box(g, M.concrete, w + 0.15, 0.14, d + 0.15, 0, 0, 0), f0, f0 + 0.05, 'drop');
    // Frame: columns, first slab, upper columns, roof slab
    for (const cx of [-1, 0, 1]) for (const cz of [-1, 1]) {
      animate(box(g, M.concrete, 0.13, 1.0, 0.13, cx * (w / 2 - 0.12), 0.14, cz * (d / 2 - 0.12)), f0 + 0.05, f0 + 0.1, 'rise', h0 + 0.06);
      if (cx * flip <= 0) animate(box(g, M.concrete, 0.13, 0.95, 0.13, cx * (w / 2 - 0.12), 1.24, cz * (d / 2 - 0.12)), f0 + 0.11, f0 + 0.15, 'rise', h0 + 0.09);
    }
    animate(box(g, M.concrete, w, 0.1, d, 0, 1.14, 0), f0 + 0.09, f0 + 0.13, 'drop');

    // Ground floor
    animate(box(g, M.wall, w - 0.05, 1.02, d - 0.05, 0, 0.13, -0.02), h0, h0 + 0.06, 'rise');
    const up = w * 0.66;
    const ux = (-flip * (w - up)) / 2;
    // Upper floor steps out over the entrance
    animate(box(g, upper, up + 0.1, 1.02, d + 0.25, ux, 1.23, 0.1), h0 + 0.04, h0 + 0.09, 'rise');
    animate(box(g, M.white, up + 0.4, 0.12, d + 0.6, ux, 2.25, 0.12), h0 + 0.08, h0 + 0.12, 'drop');
    animate(box(g, M.timber, 0.55, 1.02, 0.06, ux - flip * (up / 2 - 0.34), 1.23, d / 2 + 0.25), h0 + 0.08, h0 + 0.12, 'pop');
    // Terrace rail
    animate(box(g, M.glass, w - up - 0.08, 0.32, 0.04, flip * (up / 2 + 0.03), 1.24, d / 2 - 0.06), h0 + 0.1, h0 + 0.13, 'pop');
    // Windows and door
    animate(box(g, M.glass, up * 0.55, 0.62, 0.05, ux + flip * 0.2, 1.42, d / 2 + 0.23), h0 + 0.09, h0 + 0.13, 'pop');
    animate(box(g, M.glass, 1.15, 0.68, 0.05, -flip * 0.62, 0.3, d / 2 - 0.03), h0 + 0.09, h0 + 0.13, 'pop');
    if (i === HOME) {
      // The door the finale walks up to: hinged, with a lit hallway behind it
      const at = d / 2 - 0.02;
      animate(box(g, M.inside, 0.44, 0.8, 0.02, 0.5, 0.14, at), h0 + 0.1, h0 + 0.13, 'pop');
      const hinge = new THREE.Group();
      hinge.position.set(0.28, 0.14, at + 0.03);
      g.add(hinge);
      box(hinge, M.timber, 0.44, 0.8, 0.04, 0.22, 0, 0);
      box(hinge, M.stone, 0.03, 0.2, 0.05, 0.38, 0.3, 0.02);
      animate(hinge, h0 + 0.1, h0 + 0.13, 'pop');
      frontDoor = hinge;
      for (const [fw, fh, fx, fy] of [[0.56, 0.05, 0.5, 0.95], [0.05, 0.86, 0.25, 0.14], [0.05, 0.86, 0.75, 0.14]]) animate(box(g, M.dark, fw, fh, 0.08, fx, fy, at + 0.02), h0 + 0.1, h0 + 0.13, 'pop');
      animate(box(g, M.dark, 1.0, 0.05, 0.5, 0.5, 1.1, at + 0.22), h0 + 0.1, h0 + 0.13, 'pop');
      animate(box(g, M.kerb, 0.8, 0.07, 0.3, 0.5, 0, d / 2 + 0.2), h0 + 0.1, h0 + 0.13, 'pop');
      // Window bars, seen up close
      for (const k of [-0.33, 0, 0.33]) animate(box(g, M.dark, 0.03, 0.62, 0.07, ux + 0.2 + k * up * 0.55, 1.42, d / 2 + 0.24), h0 + 0.1, h0 + 0.13, 'pop');
      for (const k of [-0.19, 0.19]) animate(box(g, M.dark, 0.03, 0.68, 0.07, -0.62 + k * 1.15, 0.3, d / 2 - 0.02), h0 + 0.1, h0 + 0.13, 'pop');
    } else {
      animate(box(g, M.timber, 0.42, 0.78, 0.06, flip * 0.5, 0.14, d / 2 - 0.03), h0 + 0.09, h0 + 0.13, 'pop');
    }
    for (const s of [-1, 1]) animate(box(g, M.glass, 0.05, 0.5, 0.9, s * (w / 2 - 0.01), 0.42, -0.2), h0 + 0.09, h0 + 0.13, 'pop');
    // Garden side: bedroom windows above, sliding doors below, balcony with rail
    animate(box(g, M.glass, 0.5, 0.6, 0.05, ux - 0.45, 1.44, -d / 2 - 0.02), h0 + 0.09, h0 + 0.13, 'pop');
    animate(box(g, M.glass, 0.72, 0.8, 0.05, ux + 0.38, 1.3, -d / 2 - 0.02), h0 + 0.09, h0 + 0.13, 'pop');
    animate(box(g, M.white, 1.1, 0.08, 0.42, ux + 0.36, 1.16, -d / 2 - 0.2), h0 + 0.09, h0 + 0.13, 'pop');
    animate(box(g, M.glass, 1.1, 0.3, 0.03, ux + 0.36, 1.24, -d / 2 - 0.4), h0 + 0.1, h0 + 0.14, 'pop');
    animate(box(g, M.glass, 1.3, 0.72, 0.05, -flip * 0.5, 0.2, -d / 2 - 0.01), h0 + 0.09, h0 + 0.13, 'pop');
    animate(box(g, M.timber, 0.4, 0.76, 0.05, flip * 0.75, 0.15, -d / 2 - 0.01), h0 + 0.09, h0 + 0.13, 'pop');
    // Path and flower bed
    animate(box(g, M.kerb, 0.6, 0.03, 0.95, flip * 0.5, 0, d / 2 + 0.6), h0 + 0.1, h0 + 0.14, 'pop');
    for (const [hx, mt] of [[-flip * 1.15, M.leaf], [-flip * 0.75, M.flower], [-flip * 0.38, M.leaf]] as const) {
      const b = new THREE.Mesh(blob, mt);
      b.scale.set(0.22, 0.18, 0.18);
      b.castShadow = true;
      const h = new THREE.Group();
      h.add(b);
      h.position.set(hx, 0.1, d / 2 + 0.55);
      g.add(h);
      animate(h, h0 + 0.1, h0 + 0.14, 'pop');
    }
  };
  plots.forEach((p) => villa(p.x, p.z, p.dir, p.i));

  // Avenue trees and street lights
  const bulbs: THREE.PointLight[] = [];
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const x = -9.875 + i * 3.95;
      if (i > 0 && i < 5) animate(tree(x, s * 1.5, 0.62), 0.82 + i * 0.012, 0.88 + i * 0.012, 'pop');
      if (i % 2 === 0 && s === 1) {
        const l = new THREE.Group();
        box(l, M.dark, 0.06, 1.9, 0.06, 0, 0, 0);
        box(l, M.dark, 0.06, 0.05, 0.6, 0, 1.88, -0.27);
        box(l, M.lamp, 0.12, 0.04, 0.28, 0, 1.84, -0.45);
        l.position.set(x + (i === 0 ? 0.5 : -1.4), 0, s * 1.16);
        const bulb = new THREE.PointLight('#ffc76a', 0, 6, 1.8);
        bulb.position.set(0, 1.7, -0.5);
        l.add(bulb);
        bulbs.push(bulb);
        world.add(l);
        animate(l, 0.8 + i * 0.01, 0.86 + i * 0.01, 'rise');
      }
    }
  }

  const porch = new THREE.PointLight('#ffbf5e', 0, 5, 1.6);
  porch.position.set(0.5, 1.0, -2.1);
  world.add(porch);

  /* ── Life on the street: cars and birds, moving on their own clock ── */
  const car = (body: THREE.Material, z: number, dir: number) => {
    const c = new THREE.Group();
    box(c, body, 0.95, 0.2, 0.44, 0, 0.09, 0);
    box(c, M.dark, 0.52, 0.17, 0.38, -0.04, 0.28, 0);
    box(c, body, 0.46, 0.03, 0.38, -0.04, 0.44, 0);
    for (const a of [-0.29, 0.29]) for (const b of [-0.2, 0.2]) box(c, M.dark, 0.17, 0.16, 0.06, a, 0.02, b);
    for (const b of [-0.14, 0.14]) box(c, M.lamp, 0.03, 0.06, 0.1, 0.475, 0.17, b);
    c.position.set(0, 0.05, z);
    c.rotation.y = dir > 0 ? 0 : Math.PI;
    world.add(c);
    return c;
  };
  const cars = [
    { o: car(M.red, 0.42, 1), dir: 1, speed: 2.1, at: 3 },
    { o: car(M.silver, -0.42, -1), dir: -1, speed: 1.6, at: 12 },
  ];
  const wing = geo(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.07, 0, 0, 0.09, 0.42, 0, -0.03], 3)));
  wing.computeVertexNormals();
  const birdMat = new THREE.MeshBasicMaterial({ color: '#38413d', side: THREE.DoubleSide });
  const birds = [0, 1, 2, 3, 4].map((i) => {
    const b = new THREE.Group();
    const l = new THREE.Mesh(wing, birdMat);
    const r = new THREE.Mesh(wing, birdMat);
    r.scale.x = -1;
    b.add(l, r);
    world.add(b);
    return { b, l, r, i };
  });
  function live(t: number) {
    for (const c of cars) {
      const run = W - 1.4;
      const k = ((t * c.speed + c.at) % run) / run;
      c.o.position.x = (k - 0.5) * run * c.dir;
      // Ease in and out of existence at the ends of the road
      c.o.scale.setScalar(Math.max(0.001, clamp(k * 14) * clamp((1 - k) * 14)) * 0.9);
    }
    for (const { b, l, r, i } of birds) {
      const a = t * 0.28 + i * 0.13;
      const rad = 7.5 + (i % 3) * 0.5;
      b.position.set(Math.cos(a) * rad, 5 + Math.sin(t * 0.5 + i) * 0.4 + (i % 2) * 0.4, Math.sin(a) * rad * 0.6);
      b.rotation.y = -a;
      const flap = Math.sin(t * 9 + i * 1.7) * 0.55;
      l.rotation.z = flap;
      r.rotation.z = -flap;
    }
    slew.rotation.y = current * 9 + t * 0.12;
  }

  /* ── Tower crane, on site only while the frames go up ── */
  const crane = new THREE.Group();
  crane.position.set(1.97, 0, -1.35);
  box(crane, M.concrete, 0.8, 0.15, 0.8, 0, 0, 0);
  for (const a of [-1, 1]) for (const b of [-1, 1]) box(crane, M.crane, 0.05, 6, 0.05, a * 0.15, 0.1, b * 0.15);
  for (let y = 0.4; y < 6; y += 0.42) box(crane, M.crane, 0.34, 0.04, 0.34, 0, y, 0);
  const slew = new THREE.Group();
  slew.position.y = 6.1;
  crane.add(slew);
  box(slew, M.crane, 0.4, 0.4, 0.4, 0, 0, 0);
  box(slew, M.crane, 6.4, 0.07, 0.07, 1.9, 0.12, -0.13);
  box(slew, M.crane, 6.4, 0.07, 0.07, 1.9, 0.12, 0.13);
  box(slew, M.crane, 6.4, 0.05, 0.05, 1.9, 0.42, 0);
  for (let i = 0; i < 16; i++) box(slew, M.crane, 0.04, 0.32, 0.28, -1.2 + i * 0.4, 0.12, 0);
  box(slew, M.dark, 0.6, 0.45, 0.5, -1.1, -0.28, 0);
  const cable = box(slew, M.dark, 0.025, 1, 0.025, 4, -2.4, 0);
  cable.scale.y = 2.5;
  box(slew, M.concrete, 1.1, 0.12, 0.3, 4, -2.5, 0);
  world.add(crane);

  /* ── Timeline ── */
  const warm = new THREE.Color('#ffc487');
  const moon = new THREE.Color('#8fb4d8');
  const look = new THREE.Vector3();
  let focusAspect = 1;
  let fit = 1; // how far to pull back so the whole site stays inside the focus area
  function pose(p: number) {
    for (const { obj, from, to, mode, y, until } of parts) {
      const t = clamp((p - from) / (to - from));
      if (mode === 'fadeOut') {
        obj.visible = t < 1;
        obj.position.y = y - t * 0.7;
        continue;
      }
      obj.visible = t > 0 && p < until;
      if (!obj.visible) continue;
      if (mode === 'rise') obj.scale.y = Math.max(0.001, easeOut(t));
      else if (mode === 'growX') obj.scale.x = Math.max(0.001, easeOut(t));
      else if (mode === 'pop') obj.scale.setScalar(Math.max(0.001, backOut(t)));
      else obj.position.y = y + (1 - easeOut(t)) * 2.2;
    }
    const craneIn = easeOut(clamp((p - 0.4) / 0.08));
    const craneOut = easeOut(clamp((p - 0.8) / 0.09));
    crane.visible = craneIn > 0 && craneOut < 1;
    crane.scale.y = Math.max(0.001, craneIn * (1 - craneOut));
    for (const c of cars) c.o.visible = p > 0.9;
    // Evening, then night: the sun warms and sinks, windows and street lamps come on
    const dusk = span(p, 0.86, 0.98);
    const night = span(p, 1.0, 1.2);
    M.glass.emissiveIntensity = dusk * 0.55 + night * 0.75;
    M.lamp.emissiveIntensity = night * 3;
    bulbs.forEach((b) => (b.intensity = night * 9));
    porch.intensity = night * 5;
    sun.color.set('#fff0d2').lerp(warm, dusk).lerp(moon, night);
    sun.intensity = lerp(3.4, 0.75, night);
    sun.position.y = lerp(19, 13, dusk);
    sky.intensity = lerp(1.7, 0.55, night);
    sky.color.set('#ffffff').lerp(moon, night);
    birds.forEach(({ b }) => (b.visible = night < 0.5));

    const angle = lerp(-0.62, 0.42, Math.min(1, p));
    const height = lerp(15.5, 13, Math.min(1, p)) * fit;
    const dist = lerp(33, 30, Math.min(1, p)) * fit;
    // The swoop: from the overview, over the rooftops, to standing on the street
    const dive = calm ? 0 : easeInOut(span(p, 1.03, 1.33));
    const walk = calm ? 0 : easeInOut(span(p, 1.26, END));
    const far = Math.exp(lerp(Math.log(dist), Math.log(1.2), dive)); // even-looking zoom
    // Rounding can leave this a hair below 0 at the door, and a negative number to a
    // fractional power is NaN, which blanks the whole scene: keep it in 0..1
    const k = clamp((far - 1.2) / (dist - 1.2));
    const street = Math.max(1, 0.8 / focusAspect);
    camera.position.set(
      lerp(1.5 - walk * 0.75, Math.sin(angle) * dist, k),
      lerp(1.02 - walk * 0.12, height, Math.pow(k, 0.62)), // stay high until clear of the front row
      lerp((1.95 - walk * 1.1) * street, Math.cos(angle) * dist, k),
    );
    look.set(lerp(0.12, 0, k) + walk * 0.25, lerp(1.12 - walk * (focusAspect < 1 ? 0.6 : 0.2), 0.4, k), lerp(-2.7, 0, k));
    camera.lookAt(look);
    camera.fov = lerp(26, 50, dive);
    camera.updateProjectionMatrix();
    if (frontDoor) frontDoor.rotation.y = -1.75 * easeInOut(span(p, 1.31, 1.43));
  }

  let target = initial;
  let current = initial;
  let active = true;
  let raf = 0;
  let clock = 0;
  let last = 0;
  let odd = false;
  let posed = -1;
  const draw = () => {
    if (posed !== current) pose(current);
    renderer.shadowMap.needsUpdate = posed !== current || crane.visible;
    posed = current;
    live(clock);
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const gap = target - current;
    // With nothing being scrolled, half the frame rate is plenty for cars and birds
    odd = !odd;
    if (gap === 0 && odd) return;
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    clock += dt;
    current = Math.abs(gap) < 0.0004 ? target : current + gap * (1 - Math.exp(-dt * 8.5));
    draw();
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!active || still || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', run);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Shift the picture so the model sits in the middle of the focus area
    const c = canvas.getBoundingClientRect();
    const f = focus.getBoundingClientRect();
    camera.setViewOffset(w, h, w / 2 - (f.left - c.left + f.width / 2), h / 2 - (f.top - c.top + f.height / 2), w, h);
    focusAspect = f.width / f.height;
    posed = -1;
    fit = Math.max(1, (1.74 * h) / f.width, (0.92 * h) / f.height);
    camera.updateProjectionMatrix();
    draw();
  };
  resize();
  run();

  return {
    setProgress(p) {
      target = Math.min(END, Math.max(0, p));
    },
    setActive(a) {
      active = a;
      run();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', run);
      birdMat.dispose();
      geometries.forEach((g) => g.dispose());
      Object.values(M).forEach((m) => m.dispose());
      release(renderer);
    },
  };
}
