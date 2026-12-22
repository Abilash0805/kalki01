import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/**
 * Architect's model of a residential layout that builds itself: bare land, then a
 * road and marked plots, then foundations and frames, then finished villas.
 * Everything is a function of one number (progress, 0..1), so it can be scrubbed
 * by scroll in either direction. Renders only when something has changed.
 */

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

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const backOut = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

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
export function createPlotScene(canvas: HTMLCanvasElement, focus: HTMLElement, initial = 0): PlotScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 1, 200);

  scene.add(new THREE.HemisphereLight('#ffffff', '#8c9a78', 1.7));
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
  };

  const geometries = new Set<THREE.BufferGeometry>();
  const geo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.add(g);
    return g;
  };
  const unit = geo(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0));
  const parts: Part[] = [];
  const flat = new Set<THREE.Material>([M.glass, M.kerb, M.stone, M.paint, M.lawn, M.timber, M.road]);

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
    animate(box(g, M.timber, 0.42, 0.78, 0.06, flip * 0.5, 0.14, d / 2 - 0.03), h0 + 0.09, h0 + 0.13, 'pop');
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
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const x = -9.875 + i * 3.95;
      if (i > 0 && i < 5) animate(tree(x, s * 1.5, 0.62), 0.82 + i * 0.012, 0.88 + i * 0.012, 'pop');
      if (i % 2 === 0 && s === 1) {
        const l = new THREE.Group();
        box(l, M.dark, 0.06, 1.9, 0.06, 0, 0, 0);
        box(l, M.dark, 0.06, 0.05, 0.6, 0, 1.88, -0.27);
        box(l, M.glass, 0.1, 0.04, 0.26, 0, 1.84, -0.45);
        l.position.set(x + (i === 0 ? 0.5 : 1.97), 0, s * 1.16);
        world.add(l);
        animate(l, 0.8 + i * 0.01, 0.86 + i * 0.01, 'rise');
      }
    }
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
    slew.rotation.y = p * 11;
    // Evening: the sun warms and drops, and the windows light up
    const dusk = clamp((p - 0.86) / 0.12);
    M.glass.emissiveIntensity = dusk * 0.55;
    sun.color.set('#fff0d2').lerp(new THREE.Color('#ffc487'), dusk);
    sun.position.y = lerp(19, 13, dusk);

    const angle = lerp(-0.62, 0.42, p);
    const height = lerp(15.5, 13, p);
    const dist = lerp(33, 30, p) * fit;
    camera.position.set(Math.sin(angle) * dist, height * fit, Math.cos(angle) * dist);
    camera.lookAt(0, 0.4, 0);
  }

  let target = initial;
  let current = initial;
  let active = true;
  let raf = 0;
  const draw = () => {
    pose(current);
    renderer.render(scene, camera);
  };
  const tick = () => {
    raf = 0;
    const gap = target - current;
    current = Math.abs(gap) < 0.0004 ? target : current + gap * 0.14;
    draw();
    if (active && current !== target) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (!raf && active) raf = requestAnimationFrame(tick);
  };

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
    fit = Math.max(1, (1.74 * h) / f.width, (0.92 * h) / f.height);
    camera.updateProjectionMatrix();
    draw();
  };
  resize();

  return {
    setProgress(p) {
      target = clamp(p);
      wake();
    },
    setActive(a) {
      active = a;
      if (a) wake();
    },
    resize,
    dispose() {
      cancelAnimationFrame(raf);
      geometries.forEach((g) => g.dispose());
      Object.values(M).forEach((m) => m.dispose());
      renderer.dispose();
    },
  };
}
