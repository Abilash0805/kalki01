import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { breathe } from './stage';

/** Height of the finished tower, tips included. */
export const GOPURAM_HEIGHT = 7.75;

/** Pointed horseshoe arch (the "nasi" of South Indian temples), `w` wide and `h` high. */
function arch(w: number, h: number) {
  const half = [[0.42, 0], [0.5, 0.2], [0.49, 0.4], [0.41, 0.6], [0.27, 0.77], [0.1, 0.89]];
  const pts = [...half, [0, 1], ...half.map(([x, y]) => [-x, y]).reverse()];
  return new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x * w, y * h)));
}

/**
 * A South Indian temple gateway tower: moulded base, lit gateway, five storeys that step
 * inward with rows of small shrines on their ledges, a barrel-vaulted crown and seven
 * kalasams. Its hundreds of parts are merged so the whole tower is only four draws.
 */
export async function gopuramGeometry() {
  const faces: THREE.BufferGeometry[] = [];
  const strong: THREE.BufferGeometry[] = [];
  const fine: THREE.BufferGeometry[] = [];
  const lights: THREE.BufferGeometry[] = [];
  const bare = (g: THREE.BufferGeometry) => {
    const n = g.index ? g.toNonIndexed() : g;
    return new THREE.BufferGeometry().setAttribute('position', n.getAttribute('position'));
  };
  /** Adds a solid with its edges drawn; `angle` is how sharp a fold must be to get a line. */
  const add = (g: THREE.BufferGeometry, x: number, y: number, z: number, lines = strong, angle = 25) => {
    g.translate(x, y, z);
    faces.push(bare(g));
    lines.push(new THREE.EdgesGeometry(g, angle));
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, lines = strong) =>
    add(new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), x, y, z, lines);
  const glow = (g: THREE.BufferGeometry, x: number, y: number, z: number) => lights.push(bare(g.translate(x, y, z)));

  /** Barrel vault lying along x, or along z when turned. */
  const vault = (len: number, w: number, h: number, x: number, y: number, z: number, turned = false, lines = fine) => {
    const g = new THREE.ExtrudeGeometry(arch(w, h), { depth: len, bevelEnabled: false }).translate(0, 0, -len / 2);
    add(turned ? g : g.rotateY(Math.PI / 2), x, y, z, lines, 30);
  };
  /** Square domed shrine that stands on the corners of a ledge. */
  const kuta = (s: number, h: number, x: number, y: number, z: number) => {
    box(s, h * 0.45, s, x, y, z, fine);
    const dome = [[0.62, 0], [0.66, 0.12], [0.5, 0.3], [0.2, 0.43], [0.05, 0.47], [0, 0.6]].map(([a, b]) => new THREE.Vector2(a * s, b * h));
    add(new THREE.LatheGeometry(dome, 4).rotateY(Math.PI / 4), x, y + h * 0.45, z, fine, 20);
  };
  /** Oblong vaulted shrine that stands between them. */
  const sala = (len: number, s: number, h: number, x: number, y: number, z: number, turned = false) => {
    box(turned ? s : len, h * 0.45, turned ? len : s, x, y, z, fine);
    vault(len * 1.08, s * 1.15, h * 0.5, x, y + h * 0.45, z, turned);
  };

  // Moulded base with steps up to the gateway
  box(6.5, 0.2, 4.3, 0, 0, 0);
  box(6.1, 0.14, 3.9, 0, 0.2, 0);
  box(5.8, 0.14, 3.6, 0, 0.34, 0);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) box(1.5, 0.12, 0.2, 0, 0.24 - i * 0.12, s * (2.05 + i * 0.2), fine);

  // Ground storey: two solid halves with the passage running between them
  const floor = 0.48;
  const wall = 1.45;
  for (const s of [-1, 1]) {
    box(2.1, wall, 3.2, s * 1.65, floor, 0);
    for (const x of [0.72, 1.3, 1.9, 2.55]) for (const z of [-1.64, 1.64]) {
      box(0.13, wall - 0.12, 0.1, s * x, floor, z, fine);
      box(0.24, 0.1, 0.16, s * x, floor + wall - 0.12, z, fine);
    }
    for (const z of [-1.2, -0.4, 0.4, 1.2]) box(0.1, wall, 0.13, s * 2.74, floor, z, fine);
    for (const z of [-1.62, 1.62]) glow(new THREE.BoxGeometry(0.26, 0.6, 0.03), s * 1.6, floor + 0.7, z);
  }
  box(1.2, 0.25, 3.2, 0, floor + wall - 0.25, 0);
  glow(new THREE.BoxGeometry(1.2, wall - 0.25, 0.04), 0, floor + (wall - 0.25) / 2, 0);
  let y = floor + wall;
  box(5.95, 0.1, 3.75, 0, y, 0);
  box(5.7, 0.08, 3.5, 0, y + 0.1, 0);
  y += 0.18;

  // Five storeys, each smaller than the one below
  const storeys = [[5.35, 3.15, 0.86], [4.72, 2.74, 0.79], [4.15, 2.38, 0.72], [3.65, 2.06, 0.65], [3.2, 1.78, 0.58]];
  for (const [i, [w, d, h]] of storeys.entries()) {
    await breathe();
    const s = 0.4 - i * 0.035; // size of the shrines on this ledge
    const [iw, id] = [w - s * 1.7, d - s * 1.7];
    box(iw, h - 0.13, id, 0, y, 0);
    for (const f of [-1, 1]) {
      await breathe();
      const z = f * (d / 2 - s / 2);
      for (const e of [-1, 1]) {
        kuta(s, h * 0.95, e * (w / 2 - s / 2), y, z);
        sala(w * 0.2, s * 0.85, h * 0.88, e * w * 0.24, y, z);
      }
      // Lit opening in the middle of the storey, framed and arched
      const bay = w * 0.125;
      for (const e of [-1, 1]) box(0.07, h * 0.62, s * 0.9, e * bay * 0.5, y, z, strong);
      add(new THREE.ExtrudeGeometry(arch(bay * 1.5, h * 0.62), { depth: s * 0.9, bevelEnabled: false }).translate(0, 0, (-s * 0.9) / 2), 0, y + h * 0.6, z, strong, 30);
      glow(new THREE.BoxGeometry(bay * 0.86, h * 0.6, 0.03), 0, y + h * 0.3, z);
      sala(d * 0.3, s * 0.8, h * 0.85, f * (w / 2 - s / 2), y, 0, true);
    }
    y += h - 0.13;
    const [cw, cd] = [iw + 0.24, id + 0.24];
    box(cw, 0.07, cd, 0, y, 0);
    box(cw - 0.12, 0.06, cd - 0.12, 0, y + 0.07, 0, fine);
    y += 0.13;
  }
  await breathe();

  // Crown: neck, ledge and barrel vault with a horseshoe gable at each end
  box(2.35, 0.26, 0.95, 0, y, 0);
  for (const x of [-0.75, 0, 0.75]) for (const z of [-0.49, 0.49]) glow(new THREE.BoxGeometry(0.28, 0.16, 0.02), x, y + 0.13, z);
  y += 0.26;
  box(2.75, 0.07, 1.35, 0, y, 0);
  y += 0.07;
  const rise = 1.05;
  vault(2.6, 1.3, rise, 0, y, 0, false, strong);
  for (let i = -3; i <= 3; i++) vault(0.05, 1.34, rise * 1.02, i * 0.36, y, 0);
  for (const e of [-1, 1]) {
    vault(0.12, 1.62, rise * 1.2, e * 1.34, y, 0, false, strong);
    glow(new THREE.ExtrudeGeometry(arch(0.62, 0.58), { depth: 0.02, bevelEnabled: false }).rotateY(Math.PI / 2), e * 1.41 - 0.01, y + 0.18, 0);
  }
  // Seven kalasams along the ridge
  const pot = [[0.02, 0], [0.07, 0.03], [0.04, 0.08], [0.11, 0.16], [0.11, 0.23], [0.04, 0.3], [0.06, 0.33], [0.02, 0.38], [0, 0.52]].map(([a, b]) => new THREE.Vector2(a, b));
  for (let i = -3; i <= 3; i++) {
    glow(new THREE.LatheGeometry(pot, 10), i * 0.36, y + rise, 0);
  }

  const parts: THREE.BufferGeometry[] = [];
  for (const list of [faces, strong, fine, lights]) {
    await breathe();
    parts.push(mergeGeometries(list));
  }
  return { faces: parts[0], strong: parts[1], fine: parts[2], lights: parts[3] };
}
