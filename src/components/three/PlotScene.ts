import * as THREE from 'three';
import type { MotionLevel } from '@/lib/motionLevel';
import { hallTexture, roomTexture, shadeTexture, type PlotAssets } from './plot/assets';
import { bladeMaterial, D, earthGeometry, groundMaterial, keepNormals, topGeometry, W } from './plot/ground';
import { bar, box, merge, pipe, seeded } from './plot/kit';
import { palmGeometry, shrubGeometry, treeGeometry, tuftGeometry } from './plot/plants';
import { carParts, craneParts, rollerParts, VD, villaStages, type Skin } from './plot/villa';
import { breathe, clamp, easeInOut, easeOut, lerp, release, sharpness, span } from './stage';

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

type Mode = 'rise' | 'drop' | 'grow' | 'shrink';
interface Part {
  obj: THREE.Object3D;
  from: number;
  to: number;
  mode: Mode;
  y: number;
  /** Progress after which the part is hidden inside something else and is skipped. */
  until: number;
}

export interface PlotScene {
  setProgress: (p: number) => void;
  setActive: (active: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

/** Waits, without holding up the page, until the graphics chip has done everything asked of it so far. */
async function caughtUp(gl: WebGL2RenderingContext) {
  const mark = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!mark) return breathe(); // the context is gone
  gl.flush();
  const giveUp = performance.now() + 3000;
  do await new Promise<void>((r) => setTimeout(r, 4));
  while (gl.getSyncParameter(mark, gl.SYNC_STATUS) === gl.UNSIGNALED && performance.now() < giveUp);
  gl.deleteSync(mark);
}

/** Resolves once the first picture is on the canvas. It is built in small steps, so the page stays smooth meanwhile.
 *  It is never rushed, which would freeze the page: a still picture stands in until then.
 *  `focus` is the part of the canvas the model should be centred in and fit inside. */
export async function createPlotScene(canvas: HTMLCanvasElement, focus: HTMLElement, { tex, sky: skyMap }: PlotAssets, initial = 0, level: MotionLevel = 'full'): Promise<PlotScene> {
  const calm = level === 'calm';
  const still = level === 'still';
  const small = window.innerWidth < 768;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false; // redrawn only when something that casts one has moved
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // asking makes the page wait for each shader
  renderer.localClippingEnabled = true; // the road is laid by moving a cut along it

  await breathe();
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.25, 320);

  // Daylight comes from a photographed sky; the sun adds the hard light and the shadows
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(skyMap).texture;
  pmrem.dispose();
  await breathe();
  const sky = new THREE.HemisphereLight('#dfeaf5', '#8a7a5c', 0.5);
  scene.add(sky);
  const sun = new THREE.DirectionalLight('#fff0d2', 3.4);
  sun.position.set(-13, 15, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 2048 : 3072);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 11, bottom: -11, near: 1, far: 50 });
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 2.2;
  scene.add(sun);

  const land = { uClear: { value: 0 }, uLawn: { value: 0 } };
  const cut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const kerbCut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const paintCut = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0);
  const mat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, vertexColors: true, ...extra });
  const wall = (color: string) => mat(color, { map: tex.plaster, bumpMap: tex.plaster, bumpScale: 0.4, roughness: 0.9 });
  const leaf = (map: THREE.Texture, r: number, g: number, b: number) => keepNormals(new THREE.MeshStandardMaterial({ map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.75, vertexColors: true, color: new THREE.Color().setRGB(r, g, b) }));
  const room = roomTexture();
  const M = {
    earth: mat('#ffffff', { map: tex.dirt, normalMap: tex['dirt-n'], normalScale: new THREE.Vector2(1.6, 1.6), roughness: 1 }),
    ground: groundMaterial(tex, land),
    wildBlades: bladeMaterial(tex, land, false),
    lawnBlades: bladeMaterial(tex, land, true),
    road: mat('#8f9294', { map: tex.asphalt, normalMap: tex['asphalt-n'], roughness: 0.92, clippingPlanes: [cut] }),
    kerb: mat('#dcd9d0', { map: tex.concrete, clippingPlanes: [kerbCut] }),
    walk: mat('#d8c8b4', { map: tex.paver, clippingPlanes: [kerbCut] }),
    paint: mat('#e9e7dd', { transparent: true, opacity: 0.86, clippingPlanes: [paintCut], polygonOffset: true, polygonOffsetFactor: -2 }),
    chalk: mat('#f2efe6'),
    yellow: mat('#e3a91f', { roughness: 0.5 }),
    sandPile: mat('#e0c08e', { map: tex.dirt, bumpMap: tex.dirt, bumpScale: 2 }),
    plaster: wall('#f0e9dc'),
    white: wall('#fbf9f3'),
    sand: wall('#d8c09a'),
    clay: wall('#b4674a'),
    slate: wall('#84908f'),
    concrete: mat('#c9c6be', { map: tex.concrete, bumpMap: tex.concrete, bumpScale: 0.8 }),
    brick: mat('#e8dcd2', { map: tex.brick, bumpMap: tex.brick, bumpScale: 1.5 }),
    paver: mat('#d9cdbd', { map: tex.paver, bumpMap: tex.paver, bumpScale: 1 }),
    timber: mat('#c98f5c', { map: tex.wood, roughness: 0.55 }),
    alu: mat('#2a2d2f', { roughness: 0.42, metalness: 0.6 }),
    steel: mat('#b9bdbf', { roughness: 0.32, metalness: 0.85 }),
    rust: mat('#7d4a30', { metalness: 0.4 }),
    glass: mat('#6d858f', { roughness: 0.05, metalness: 0.82, envMapIntensity: 1.25, emissive: new THREE.Color('#ffd9a0'), emissiveMap: room, emissiveIntensity: 0 }),
    clearGlass: mat('#c9dde0', { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.28, depthWrite: false }),
    lamp: mat('#fff3d0', { emissive: new THREE.Color('#ffd98a'), emissiveIntensity: 0 }),
    hall: new THREE.MeshBasicMaterial({ map: hallTexture(), toneMapped: false }),
    bark: mat('#a08a76', { map: tex.bark, bumpMap: tex.bark, bumpScale: 2 }),
    palmBark: mat('#b8a894', { map: tex['palm-bark'], bumpMap: tex['palm-bark'], bumpScale: 2 }),
    frond: keepNormals(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 })),
    leaf: leaf(tex.leaves, 1.35, 1.75, 0.95),
    leaf2: leaf(tex.leaves, 1.75, 1.85, 0.85),
    flower: leaf(tex.flowers, 1.5, 1.3, 1.4),
    nut: mat('#6d7a2c', { roughness: 0.6 }),
    crane: mat('#e8ab16', { roughness: 0.45, metalness: 0.2 }),
    dark: mat('#25282a', { roughness: 0.7 }),
    rubber: mat('#17181a', { roughness: 0.9 }),
    red: mat('#8e1712', { roughness: 0.22, metalness: 0.35, envMapIntensity: 1.3 }),
    silver: mat('#c3c8cb', { roughness: 0.24, metalness: 0.6, envMapIntensity: 1.2 }),
    blue: mat('#1f3f63', { roughness: 0.22, metalness: 0.4, envMapIntensity: 1.3 }),
    cabin: mat('#1b2226', { roughness: 0.06, metalness: 0.6, envMapIntensity: 1.4 }),
    tail: mat('#7c0d0a', { emissive: new THREE.Color('#ff2a1a'), emissiveIntensity: 0.1 }),
    shade: new THREE.MeshBasicMaterial({ map: shadeTexture(true), color: '#0d0a05', transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    boxShade: new THREE.MeshBasicMaterial({ map: shadeTexture(false), color: '#0d0a05', transparent: true, opacity: 0.6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
    under: new THREE.MeshBasicMaterial({ map: shadeTexture(false), color: '#2a1c0c', transparent: true, opacity: 0.42, depthWrite: false }),
  };

  const geometries = new Set<THREE.BufferGeometry>();
  const geo = <T extends THREE.BufferGeometry>(g: T) => {
    geometries.add(g);
    return g;
  };
  const parts: Part[] = [];
  const world = new THREE.Group();
  scene.add(world);
  const mesh = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    const o = new THREE.Mesh(geo(g), m);
    o.castShadow = cast;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const animate = <T extends THREE.Object3D>(obj: T, from: number, to: number, mode: Mode, until = 9) => {
    parts.push({ obj, from, to, mode, until, y: obj.position.y });
    return obj;
  };
  const flat = geo(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2));
  const shade = (parent: THREE.Object3D, m: THREE.Material, w: number, d: number, x = 0, z = 0, y = 0.006) => {
    const o = new THREE.Mesh(flat, m);
    o.scale.set(w, 1, d);
    o.position.set(x, y, z);
    o.renderOrder = 1;
    parent.add(o);
    return o;
  };

  /* ── The land ── */
  await breathe();
  mesh(world, earthGeometry(), M.earth);
  await breathe();
  mesh(world, topGeometry(), M.ground, false);
  shade(world, M.under, W + 4.2, D + 4.2, 0.7, 0.5, -1.45);

  const rnd = seeded(11);
  const trees: ReturnType<typeof treeGeometry>[] = [];
  for (const s of [3, 17, 29]) {
    await breathe();
    trees.push(treeGeometry(s));
  }
  const shrubs = [5, 23].map((s) => geo(shrubGeometry(s)));
  const tree = (x: number, z: number, s: number) => {
    const g = group(world, x, 0, z);
    const kind = trees[Math.floor(rnd() * 3)];
    mesh(g, kind.wood, M.bark);
    mesh(g, kind.leaves, rnd() > 0.4 ? M.leaf : M.leaf2);
    shade(g, M.shade, 1.5, 1.5);
    g.rotation.y = rnd() * 6.28;
    g.scale.setScalar(s);
    const holder = group(world);
    holder.position.copy(g.position);
    g.position.set(0, 0, 0);
    holder.add(g);
    return holder;
  };
  const palm = (x: number, z: number, height: number, seed: number, turn: number) => {
    const g = group(world, x, 0, z);
    const p = palmGeometry(seed, height);
    mesh(g, p.trunk, M.palmBark);
    mesh(g, p.leaves, M.frond);
    mesh(g, p.nuts, M.nut);
    shade(g, M.shade, 0.7, 0.7);
    g.rotation.y = turn;
  };
  // Palms and trees that stay for good, at the edges of the site
  await breathe();
  palm(-9.75, -5.9, 3, 7, 2.6);
  await breathe();
  palm(-8.9, -6.25, 2.35, 13, 0.6);
  await breathe();
  palm(9.7, -5.95, 2.8, 19, 2.2);
  await breathe();
  tree(9.75, 6.05, 0.95);
  tree(-9.75, 6.05, 0.9);
  tree(-10, -4.6, 0.7);

  // Grass blades. Wild ones are cleared with the land; the lawns come with the homes
  const spin = new THREE.Object3D();
  const tint = new THREE.Color();
  const tuft = geo(tuftGeometry());
  const scatter = (m: THREE.Material, spots: [number, number, number][]) => {
    const o = new THREE.InstancedMesh(tuft, m, spots.length);
    spots.forEach(([x, z, s], i) => {
      spin.position.set(x, 0, z);
      spin.rotation.y = rnd() * 6.28;
      spin.scale.set(s, s * (0.7 + rnd() * 0.5), s);
      spin.updateMatrix();
      o.setMatrixAt(i, spin.matrix);
      const k = 0.75 + rnd() * 0.45;
      o.setColorAt(i, tint.setRGB(k * (0.9 + rnd() * 0.35), k, k * 0.9));
    });
    o.receiveShadow = true;
    o.frustumCulled = false;
    world.add(o);
  };
  const wild: [number, number, number][] = [];
  for (let i = 0; i < (small ? 1500 : 3200); i++) wild.push([(rnd() - 0.5) * (W - 0.3), (rnd() - 0.5) * (D - 0.3), 0.1 + rnd() * rnd() * 0.24]);
  // Overhanging the edges, so the block looks cut from a field
  for (let i = 0; i < 420; i++) {
    const side = rnd() * (W + D);
    wild.push(side < W ? [(rnd() - 0.5) * (W - 0.8), (D / 2 - 0.03) * (rnd() > 0.5 ? 1 : -1), 0.1 + rnd() * 0.1] : [(W / 2 - 0.03) * (rnd() > 0.5 ? 1 : -1), (rnd() - 0.5) * (D - 0.8), 0.1 + rnd() * 0.1]);
  }
  scatter(M.wildBlades, wild);

  // Scrub that goes when the layout is marked out
  for (let i = 0; i < 44; i++) {
    const s = 0.12 + rnd() * 0.24;
    const x = (rnd() - 0.5) * (W - 3);
    const g = group(world, x, 0, (rnd() - 0.5) * (D - 3));
    const o = mesh(g, shrubs[i % 2], rnd() > 0.5 ? M.leaf2 : M.leaf);
    o.scale.set(s * 1.25, s * 1.05, s * 1.2);
    o.rotation.y = rnd() * 6.28;
    shade(g, M.shade, s * 3, s * 3);
    const at = 0.13 + ((x + W / 2) / W) * 0.13;
    animate(g, at, at + 0.04, 'shrink');
  }

  await breathe();

  /* ── The layout ── */
  const long = W - 0.06;
  mesh(world, box(long, 0.035, 1.8, 0, 0, 0, 2.2), M.road, false);
  mesh(world, merge([-1, 1].map((s) => box(long, 0.085, 0.09, 0, 0, s * 0.945, 1, 0.75, 1))), M.kerb, false);
  mesh(world, merge([-1, 1].map((s) => box(long, 0.07, 0.3, 0, 0, s * 1.14, 0.62))), M.walk, false);
  const marks: THREE.BufferGeometry[] = [-1, 1].map((s) => box(long, 0.002, 0.03, 0, 0.0355, s * 0.82));
  for (let i = 0; i < 14; i++) marks.push(box(0.7, 0.002, 0.05, -9.75 + i * 1.5, 0.0355, 0));
  mesh(world, merge(marks), M.paint, false);

  const PW = 3.7;
  const PD = 4.6;
  const plots: { x: number; z: number; dir: number; i: number }[] = [];
  for (let c = 0; c < 5; c++) for (const dir of [-1, 1]) plots.push({ x: (c - 2) * 3.95, z: dir * 3.72, dir, i: plots.length });
  const flipOf = (i: number) => (i % 4 < 2 ? 1 : -1);
  const h0Of = (i: number) => 0.7 + ((i * 3) % 10) * 0.014;
  const HOME = 4; // the villa in the middle of the far row

  plots.forEach(({ x, z, dir, i }) => {
    const t0 = 0.27 + i * 0.011;
    // Chalk lines and painted survey stones mark the plot...
    const lines = group(world, x, 0, z);
    mesh(lines, merge([-1, 1].flatMap((s) => [box(PW, 0.012, 0.045, 0, 0, (s * PD) / 2), box(0.045, 0.012, PD, (s * PW) / 2, 0, 0)])), M.chalk, false);
    animate(lines, t0, t0 + 0.03, 'rise', h0Of(i) + 0.1);
    const stones = group(world, x, 0, z);
    const at = [-1, 1].flatMap((s) => [-1, 1].map((q) => [(s * PW) / 2, (q * PD) / 2]));
    mesh(stones, merge(at.map(([a, b]) => box(0.09, 0.24, 0.09, a, 0, b, 1, 0.6, 1))), M.chalk);
    mesh(stones, merge(at.map(([a, b]) => box(0.094, 0.08, 0.094, a, 0.162, b))), M.yellow);
    animate(stones, t0 + 0.02, t0 + 0.06, 'rise', h0Of(i) + 0.1);
    // ...until each home gets its boundary wall, open at the gate
    const b = h0Of(i) + 0.07;
    const front = (-dir * PD) / 2;
    const gate = (dir < 0 ? 1 : -1) * flipOf(i) * 0.5;
    const span = (from: number, to: number, h: number): THREE.BufferGeometry[] => [box(to - from, h, 0.06, (from + to) / 2, 0, front, 1.6, 0.65, 1)];
    const walls = [
      box(PW, 0.34, 0.06, 0, 0, -front, 1.6, 0.65, 1),
      box(0.06, 0.3, PD, -PW / 2, 0, 0, 1.6, 0.65, 1),
      box(0.06, 0.3, PD, PW / 2, 0, 0, 1.6, 0.65, 1),
      ...span(-PW / 2, gate - 0.42, 0.2),
      ...span(gate + 0.42, PW / 2, 0.2),
      ...[-1, 1].map((s) => box(0.12, 0.36, 0.12, gate + s * 0.44, 0, front, 1.6, 0.65, 1)),
    ];
    const fence = group(world, x, 0, z);
    mesh(fence, merge(walls), M.plaster);
    mesh(fence, merge([...[-1, 1].map((s) => box(0.16, 0.03, 0.16, gate + s * 0.44, 0.36, front)), box(gate - 0.42 + PW / 2, 0.022, 0.09, (gate - 0.42 - PW / 2) / 2, 0.2, front), box(PW / 2 - gate - 0.42, 0.022, 0.09, (gate + 0.42 + PW / 2) / 2, 0.2, front)]), M.white);
    animate(fence, b, b + 0.05, 'rise');
  });

  /* ── The homes ── */
  let frontDoor: THREE.Object3D | null = null;
  const accents = ['white', 'sand', 'white', 'clay', 'slate'] as const;
  // The villas come in mirrored pairs, so the ten of them share three sets of walls
  const kinds = new Map<string, ReturnType<typeof villaStages>>();
  const kind = (flip: number, home: boolean) => {
    const key = `${flip}${home}`;
    if (!kinds.has(key)) kinds.set(key, villaStages(flip, home));
    return kinds.get(key)!;
  };
  // Planting under the window, one piece for each kind of leaf
  const beds = [1, -1].map((flip) => {
    const at: [number, number, 'leaf' | 'leaf2' | 'flower'][] = [[-1.22, 0.24, 'leaf'], [-0.86, 0.2, 'flower'], [-0.5, 0.21, 'leaf2'], [-0.13, 0.16, 'leaf'], [1.18, 0.2, 'flower']];
    const place = new THREE.Matrix4();
    const turn = new THREE.Quaternion();
    return (['leaf', 'leaf2', 'flower'] as const).map((skin) => {
      const pieces = at.flatMap(([x, s, m], k) => (m === skin ? [shrubs[k % 2].clone().applyMatrix4(place.compose(new THREE.Vector3(x * flip, 0, VD / 2 + 0.24), turn.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1 + k * 2), new THREE.Vector3(s * 1.05, s * 1.1, s)))] : []));
      return [skin, merge(pieces)] as const;
    });
  });
  const quiet = new Set<Skin>(['clearGlass', 'lamp', 'glass', 'paver', 'rust']); // cast no shadow worth its cost
  const villa = (x: number, z: number, dir: number, i: number) => {
    const g = group(world, x, 0.01, z + dir * 0.35);
    g.rotation.y = dir < 0 ? 0 : Math.PI; // front faces the road
    const flip = flipOf(i);
    const f0 = 0.46 + ((i * 7) % 10) * 0.012; // foundation
    const h0 = h0Of(i); // finished house
    const accent = accents[(i * 2 + (i > 4 ? 1 : 0)) % 5];
    for (const s of kind(flip, i === HOME)) {
      const start = s.after === 'f' ? f0 : h0;
      const stage = group(g, 0, s.y);
      for (const [skin, [piece]] of Object.entries(s.skins) as [Skin, THREE.BufferGeometry[]][]) mesh(stage, piece, skin === 'accent' ? M[accent] : M[skin], !quiet.has(skin));
      animate(stage, start + s.from, start + s.to, s.mode, s.until === undefined ? 9 : h0 + s.until);
    }
    const dim = group(g);
    shade(dim, M.boxShade, 3.7, 3.7);
    animate(dim, f0, f0 + 0.05, 'grow');
    if (i === HOME) {
      // The door the finale walks up to: hinged, with a lit hallway behind it
      const at = VD / 2 - 0.03;
      const hall = group(g, 0.5, 0.13, at);
      mesh(hall, new THREE.PlaneGeometry(0.45, 0.82).translate(0, 0.41, 0), M.hall, false);
      animate(hall, h0 + 0.1, h0 + 0.13, 'rise');
      const hinge = group(g, 0.28, 0.13, at + 0.03);
      const leafParts = [box(0.44, 0.8, 0.03, 0.22, 0, 0, 0.5)];
      for (const [px, py, pw, ph] of [[0.12, 0.08, 0.14, 0.28], [0.32, 0.08, 0.14, 0.28], [0.12, 0.42, 0.14, 0.32], [0.32, 0.42, 0.14, 0.32]]) leafParts.push(box(pw, ph, 0.012, px, py, 0.018, 0.4, 0.8, 0.9));
      mesh(hinge, merge(leafParts), M.timber);
      mesh(hinge, merge([bar([0.395, 0.3, 0.05], [0.395, 0.56, 0.05], 0.014), box(0.014, 0.014, 0.04, 0.395, 0.32, 0.03), box(0.014, 0.014, 0.04, 0.395, 0.53, 0.03)]), M.steel);
      animate(hinge, h0 + 0.1, h0 + 0.13, 'rise');
      frontDoor = hinge;
    }
    // Paved path from the gate, and planting under the window
    const garden = group(g);
    mesh(garden, box(0.74, 0.02, 1.02, flip * 0.5, 0, VD / 2 + 0.88, 0.62), M.paver, false);
    animate(garden, h0 + 0.09, h0 + 0.13, 'rise');
    const bed = group(g);
    for (const [skin, piece] of beds[flip > 0 ? 0 : 1]) mesh(bed, piece, M[skin]);
    shade(bed, M.boxShade, 1.7, 0.75, -0.7 * flip, VD / 2 + 0.24);
    animate(bed, h0 + 0.1, h0 + 0.16, 'rise');
    // Building materials wait in the front yard
    const yard = group(g, -flip * 1.05, 0, VD / 2 + 0.62);
    if (i % 3 !== 1) mesh(yard, new THREE.ConeGeometry(0.36, 0.26, 18, 4).translate(0.1, 0.12, 0), M.sandPile).geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(3 * 200).fill(1), 3));
    if (i % 2 === 0) mesh(yard, merge([0, 1, 2].map((k) => box(0.34 - k * 0.06, 0.09, 0.2, 0.62, k * 0.09, 0, 0.5, 0.8, 1))), M.brick);
    animate(yard, f0, f0 + 0.04, 'grow', h0 + 0.09);
  };
  for (const p of plots) {
    await breathe();
    villa(p.x, p.z, p.dir, p.i);
  }
  await breathe();

  // Lawns, thickest where the finale comes close
  const lawn: [number, number, number][] = [];
  const blades = small ? 2600 : 6500;
  for (let i = 0; i < blades; i++) {
    const near = i < blades * 0.45;
    const p = near ? plots[HOME] : plots[Math.floor(rnd() * 10)];
    const x = p.x + (rnd() - 0.5) * (PW - 0.2);
    const z = near ? -1.52 - rnd() * 1.0 : p.z + (rnd() - 0.5) * (PD - 0.2);
    const lz = (z - (p.z + p.dir * 0.35)) * -p.dir;
    const lx = (x - p.x) * -p.dir * flipOf(p.i);
    if (Math.abs(lz) < VD / 2 + 0.1 && Math.abs(x - p.x) < 1.5) continue; // under the house
    if (lz > 0 && Math.abs(lx - 0.5) < 0.42) continue; // on the path
    lawn.push([x, z, near ? 0.05 + rnd() * 0.035 : 0.06 + rnd() * 0.05]);
  }
  scatter(M.lawnBlades, lawn);

  // Avenue trees and street lights
  // All lamps come on together: a change in their number swaps every shader, and both sets are made ready below
  const lamps = group(world);
  const bulbs: THREE.PointLight[] = [];
  for (let i = 0; i < 6; i++) {
    for (const s of [-1, 1]) {
      const x = -9.875 + i * 3.95;
      if (i > 0 && i < 5) animate(tree(x, s * 1.62, 0.7 + rnd() * 0.12), 0.82 + i * 0.012, 0.88 + i * 0.012, 'grow');
      if (i % 2 === 0 && s === 1) {
        const l = group(world, x + (i === 0 ? 0.5 : -1.4), 0, 1.03);
        mesh(l, merge([pipe(0.026, 1.95, 0, 0.05, 0, 10, 0.016), pipe(0.045, 0.16, 0, 0.05, 0), bar([0, 1.9, 0], [0, 2.02, -0.22], 0.022), bar([0, 2.02, -0.22], [0, 2.03, -0.5], 0.022), box(0.085, 0.03, 0.26, 0, 2.01, -0.55)]), M.alu);
        mesh(l, box(0.06, 0.012, 0.2, 0, 2.0, -0.55), M.lamp, false);
        const bulb = new THREE.PointLight('#ffc76a', 0, 6, 1.8);
        bulb.position.set(l.position.x, 1.85, 0.48);
        lamps.add(bulb);
        bulbs.push(bulb);
        animate(l, 0.8 + i * 0.01, 0.86 + i * 0.01, 'rise');
      }
    }
  }

  const porch = new THREE.PointLight('#ffbf5e', 0, 5, 1.6);
  porch.position.set(0.5, 0.95, -2.2);
  lamps.add(porch);

  await breathe();

  /* ── Life on the street: cars and birds, moving on their own clock ── */
  const carGeo = carParts();
  const car = (body: THREE.Material, x: number, z: number, turn: number) => {
    const c = group(world, x, 0.035, z);
    mesh(c, carGeo.paint, body, false);
    mesh(c, carGeo.cabin, M.cabin, false);
    mesh(c, carGeo.dark, M.rubber, false);
    mesh(c, carGeo.hubs, M.steel, false);
    mesh(c, carGeo.lamps, M.lamp, false);
    mesh(c, carGeo.tail, M.tail, false);
    shade(c, M.boxShade, 1.35, 0.78, 0, 0, 0.004);
    c.rotation.y = turn;
    return c;
  };
  const cars = [
    { o: car(M.red, 0, 0.42, 0), dir: 1, speed: 2.1, at: 3 },
    { o: car(M.silver, 0, -0.42, Math.PI), dir: -1, speed: 1.6, at: 12 },
  ];
  // Two more, parked at the kerb
  for (const [m, x, z, turn] of [[M.blue, -5.9, 0.68, 0], [M.silver, 5.7, 0.68, 0.02]] as const) animate(car(m, x, z, turn), 0.92, 0.95, 'grow');

  const wing = geo(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.05, 0, 0, 0.07, 0.17, 0.045, -0.01, 0.17, 0.045, -0.01, 0, 0, 0.07, 0.17, 0.04, 0.05, 0.17, 0.045, -0.01, 0.17, 0.04, 0.05, 0.36, -0.01, 0.06], 3)));
  wing.computeVertexNormals();
  const birdMat = new THREE.MeshBasicMaterial({ color: '#2b2f2d', side: THREE.DoubleSide });
  const birds = [0, 1, 2, 3, 4].map((i) => {
    const b = group(world);
    const l = new THREE.Mesh(wing, birdMat);
    const r = new THREE.Mesh(wing, birdMat);
    r.scale.x = -1;
    b.add(l, r);
    b.scale.setScalar(0.72);
    return { b, l, r, i };
  });
  function live(t: number) {
    for (const c of cars) {
      const run = W - 1.4;
      const k = ((t * c.speed + c.at) % run) / run;
      c.o.position.x = (k - 0.5) * run * c.dir;
      // Ease in and out of existence at the ends of the road
      c.o.scale.setScalar(Math.max(0.001, clamp(k * 14) * clamp((1 - k) * 14)));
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
  await breathe();
  const craneGeo = craneParts(6);
  await breathe();
  const crane = group(world, 1.97, 0, -1.55);
  mesh(crane, box(0.7, 0.16, 0.7, 0, 0, 0, 1, 0.6, 1), M.concrete);
  mesh(crane, craneGeo.mast, M.crane);
  const slew = group(crane, 0, 6.02, 0);
  mesh(slew, craneGeo.jib, M.crane);
  mesh(slew, craneGeo.dark, M.dark, false);
  mesh(slew, craneGeo.cab, M.glass, false);
  mesh(slew, craneGeo.weight, M.concrete);
  mesh(slew, merge([bar([3.6, 0.15, 0], [3.6, -2.3, 0], 0.012), bar([3.6, -2.3, 0], [3.2, -2.5, 0], 0.01), bar([3.6, -2.3, 0], [4, -2.5, 0], 0.01)]), M.dark, false);
  mesh(slew, merge([0, 1, 2, 3].map((k) => box(1.1, 0.03, 0.05, 3.6, -2.53, -0.09 + k * 0.06))), M.rust);

  /* ── Road roller, following the tar as it goes down ── */
  await breathe();
  const rollerGeo = rollerParts();
  const roller = group(world, 0, 0.035, 0.36);
  mesh(roller, rollerGeo.body, M.yellow);
  mesh(roller, rollerGeo.dark, M.rubber);
  mesh(roller, rollerGeo.drum, M.steel);
  shade(roller, M.boxShade, 1.3, 0.75, 0, 0, 0.004);

  /* ── Timeline ── */
  const warm = new THREE.Color('#ffc487');
  const moon = new THREE.Color('#8fb4d8');
  const look = new THREE.Vector3();
  let focusAspect = 1;
  let fit = 1; // how far to pull back so the whole site stays inside the focus area
  function pose(p: number) {
    for (const { obj, from, to, mode, y, until } of parts) {
      const t = clamp((p - from) / (to - from));
      if (mode === 'shrink') {
        obj.visible = t < 1;
        obj.scale.setScalar(Math.max(0.001, 1 - t));
        continue;
      }
      obj.visible = t > 0 && p < until;
      if (!obj.visible) continue;
      if (mode === 'rise') obj.scale.y = Math.max(0.001, easeOut(t));
      else if (mode === 'grow') obj.scale.setScalar(Math.max(0.001, easeOut(t)));
      else obj.position.y = y + (1 - easeOut(t)) * 1.6;
    }
    land.uClear.value = span(p, 0.13, 0.3);
    land.uLawn.value = span(p, 0.8, 0.93);
    const end = W / 2 + 0.1;
    cut.constant = lerp(-end, end, easeInOut(span(p, 0.16, 0.32)));
    roller.position.x = cut.constant - 0.75;
    roller.visible = p > 0.18 && p < 0.33;
    roller.scale.setScalar(Math.max(0.001, Math.min(span(p, 0.18, 0.2), 1 - span(p, 0.305, 0.33))));
    kerbCut.constant = lerp(-end, end, easeInOut(span(p, 0.19, 0.35)));
    paintCut.constant = lerp(-end, end, span(p, 0.27, 0.37));
    const craneIn = easeOut(clamp((p - 0.4) / 0.08));
    const craneOut = easeOut(clamp((p - 0.8) / 0.09));
    crane.visible = craneIn > 0 && craneOut < 1;
    crane.scale.y = Math.max(0.001, craneIn * (1 - craneOut));
    for (const c of cars) c.o.visible = p > 0.9;
    // Evening, then night: the sun warms and sinks, windows and street lamps come on
    const dusk = span(p, 0.86, 0.98);
    const night = span(p, 1.0, 1.2);
    M.glass.emissiveIntensity = dusk * 0.5 + night * 1.15;
    M.glass.envMapIntensity = lerp(1.25, 0.5, night);
    M.tail.emissiveIntensity = lerp(0.1, 1.6, night);
    scene.environmentIntensity = lerp(0.72, 0.09, night);
    M.under.opacity = lerp(0.42, 0.75, night);
    M.lamp.emissiveIntensity = night * 3;
    bulbs.forEach((b) => (b.intensity = night * 9));
    porch.intensity = night * 5;
    lamps.visible = night > 0;
    sun.color.set('#fff0d2').lerp(warm, dusk).lerp(moon, night);
    sun.intensity = lerp(3.6, 0.6, night);
    sun.position.y = lerp(15, 11.5, dusk);
    sky.intensity = lerp(0.5, 0.42, night);
    sky.color.set('#dfeaf5').lerp(moon, night);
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
  const sharp = sharpness(renderer, small ? 1.5 : 1.75);
  let turn = 0;
  let primed = false;
  const draw = () => {
    if (!primed) return;
    const moved = posed !== current;
    if (moved) pose(current);
    // Shadows follow every other frame while things move (every third on phones), and settle with the last one
    turn++;
    renderer.shadowMap.needsUpdate = posed < 0 || (moved && (turn % (small ? 3 : 2) === 0 || current === target)) || (crane.visible && !small && turn % 2 === 0);
    posed = current;
    live(clock);
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (sharp.watch(now)) resize();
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
    if (!primed || !active || still || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  document.addEventListener('visibilitychange', run);

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    sharp.size(w, h);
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
  await breathe();
  resize();
  const gl = renderer.getContext() as WebGL2RenderingContext;
  // Shaders are built off the main thread where the browser can. Then every piece is drawn once, very small and a few at a
  // time, on the still hidden canvas: otherwise each would stall the scroll when it first appears
  if (renderer.extensions.has('KHR_parallel_shader_compile')) {
    const sets = [true, false].map((lit) => {
      lamps.visible = lit;
      return renderer.compileAsync(scene, camera);
    });
    await Promise.race([Promise.all(sets), new Promise((r) => setTimeout(r, 12000))]);
  }
  for (const t of [skyMap, ...Object.values(tex)]) {
    renderer.initTexture(t);
    await caughtUp(gl);
  }
  const shown: [THREE.Object3D, boolean][] = [];
  const first = new Map<string, THREE.Mesh>(); // one thing for each material: these carry the shader work
  const rest: THREE.Mesh[] = [];
  const WARM = 1; // drawing layer that holds only what is being prepared
  scene.traverse((o) => {
    shown.push([o, o.visible]);
    if (o instanceof THREE.Light) o.layers.enable(WARM);
    if (!(o instanceof THREE.Mesh)) return;
    const key = `${(o.material as THREE.Material).uuid}${o instanceof THREE.InstancedMesh}`;
    if (first.has(key)) rest.push(o);
    else first.set(key, o);
  });
  pose(0.6);
  camera.layers.set(WARM);
  const prepare = async (some: THREE.Mesh[], lit: boolean) => {
    shown.forEach(([o]) => (o.visible = true));
    lamps.visible = lit;
    some.forEach((o) => o.layers.set(WARM));
    renderer.setViewport(0, 0, 8, 8);
    renderer.shadowMap.needsUpdate = lit && some.some((o) => o.castShadow);
    renderer.render(scene, camera);
    some.forEach((o) => o.layers.set(0));
    await caughtUp(gl);
  };
  for (const lit of [true, false]) for (const o of first.values()) await prepare([o], lit);
  for (let i = 0; i < rest.length; i += 40) await prepare(rest.slice(i, i + 40), true);
  camera.layers.set(0);
  shown.forEach(([o, v]) => (o.visible = v));
  posed = -1;
  primed = true;
  resize();
  await caughtUp(gl); // the first full picture is the heaviest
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
      [...Object.values(tex), skyMap, room, M.hall.map, M.shade.map, M.boxShade.map, M.under.map].forEach((x) => x?.dispose());
      scene.environment?.dispose();
      sun.shadow.dispose();
      release(renderer);
    },
  };
}
