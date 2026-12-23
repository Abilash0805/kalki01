import * as THREE from 'three';
import { Cards, limb, merge, seeded, shaded } from './kit';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Broad shade tree about 1.7 units tall: a forked trunk under clumps of leaf sprays. */
export function treeGeometry(seed: number) {
  const rnd = seeded(seed);
  const wood = [limb([V(0, -0.03, 0), V(0.02, 0.35, 0.01), V(-0.01, 0.72, 0.02)], 0.062, 0.04)];
  const middle = V(0, 1.2, 0);
  const crown = new Cards();
  const clumps = 11;
  for (let c = 0; c < clumps; c++) {
    const a = c * 2.4 + rnd() * 0.5;
    const r = c === 0 ? 0 : 0.27 + rnd() * 0.2;
    const at = V(Math.cos(a) * r, 0.92 + (c === 0 ? 0.58 : rnd() * 0.5), Math.sin(a) * r);
    if (c && c < 7) wood.push(limb([V(0, 0.55 + rnd() * 0.12, 0), V(at.x * 0.45, 0.8, at.z * 0.45), at], 0.028, 0.008, 5, 5));
    const size = 0.23 + rnd() * 0.08;
    for (let i = 0; i < 30; i++) {
      const out = V(rnd() - 0.5, rnd() - 0.38, rnd() - 0.5).normalize();
      const p = out.clone().multiplyScalar(size * (0.55 + rnd() * 0.5)).multiply(V(1, 0.78, 1)).add(at);
      const light = p.clone().sub(middle).normalize().multiplyScalar(0.8).add(out.clone().multiplyScalar(0.5)).add(V(0, 0.35, 0)).normalize();
      const depth = Math.min(1, p.distanceTo(middle) / 0.62);
      crown.add(p, out.add(V(rnd() - 0.5, rnd() - 0.2, rnd() - 0.5)), light, 0.2 + rnd() * 0.12, rnd() * 6.28, (0.42 + 0.58 * depth) * (0.62 + 0.38 * Math.min(1, Math.max(0, (p.y - 0.7) / 0.7))) * (0.88 + rnd() * 0.24));
    }
  }
  return { wood: merge(wood), leaves: crown.geometry() };
}

/** Rounded shrub of radius 1. */
export function shrubGeometry(seed: number) {
  const rnd = seeded(seed);
  const c = new Cards();
  for (let i = 0; i < 46; i++) {
    const out = V(rnd() - 0.5, rnd() * 0.62, rnd() - 0.5).normalize();
    const p = out.clone().multiplyScalar(0.5 + rnd() * 0.42);
    c.add(p, out.clone().add(V(rnd() - 0.5, rnd() - 0.3, rnd() - 0.5)), out.clone().add(V(0, 0.5, 0)).normalize(), 0.75 + rnd() * 0.35, rnd() * 6.28, 0.5 + 0.5 * p.y + rnd() * 0.12);
  }
  return c.geometry();
}

/** Two crossed blades-of-grass cards, 1 wide. */
export function tuftGeometry() {
  const c = new Cards();
  const up = V(0, 1, 0);
  c.add(V(0, 0.42, 0), V(0, 0, 1), up, 1, 0, 1, [0.01, 0.49]);
  c.add(V(0, 0.42, 0), V(1, 0, 0.15), up, 1, 0, 0.92, [0.51, 0.99]);
  return c.geometry();
}

/** Coconut palm: a leaning ringed trunk and arching fronds cut into leaflets. */
export function palmGeometry(seed: number, height: number) {
  const rnd = seeded(seed);
  const lean = 0.22 + rnd() * 0.18;
  const top = V(lean, height, lean * 0.3);
  const trunk = limb([V(0, -0.05, 0), V(0.02, height * 0.3, 0), V(lean * 0.45, height * 0.68, lean * 0.1), top], 0.085, 0.05, 10, 16);
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, n: THREE.Vector3, tone: number[], dim: number) => {
    for (const p of [a, b, c]) {
      pos.push(p.x, p.y, p.z);
      nor.push(n.x, n.y, n.z);
    }
    for (const k of [dim, dim, 1]) col.push(tone[0] * k, tone[1] * k, tone[2] * k);
  };
  const fronds = 19;
  for (let f = 0; f < fronds; f++) {
    const age = f / fronds; // young fronds stand up, old ones hang and yellow
    const a = f * 2.39996 + rnd() * 0.25;
    const rise = 1.15 - age * 1.45;
    const len = 0.98 + rnd() * 0.22;
    const flat = V(Math.cos(a), 0, Math.sin(a));
    const across = V(-Math.sin(a), 0, Math.cos(a));
    const at = (t: number) => top.clone().addScaledVector(flat, len * t * (1 - 0.16 * t) * Math.cos(rise * 0.75)).add(V(0, len * (Math.sin(rise) * t - (0.72 + age * 0.35) * t * t), 0));
    const tone = [0.15 + age * age * 0.2, 0.27 + age * 0.05, 0.055 + age * 0.03];
    const n = 24;
    for (let i = 1; i <= n; i++) {
      const t = 0.1 + (i / n) * 0.9;
      const p = at(t);
      const q = at(Math.min(1, t + 0.035));
      const along = q.clone().sub(at(t - 0.03)).normalize();
      const reach = 0.36 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)) * (0.9 + rnd() * 0.2);
      for (const s of [-1, 1]) {
        const tip = p.clone().addScaledVector(across, s * reach * 0.8).addScaledVector(along, reach * 0.5).add(V(0, -reach * (0.32 + rnd() * 0.25), 0));
        const light = V(across.x * s * 0.45 + flat.x * 0.25, 0.85, across.z * s * 0.45 + flat.z * 0.25).normalize();
        tri(p, q, tip, light, tone, 0.62);
      }
    }
    for (let i = 0; i < 8; i++) { // the rib
      const p = at(i / 8);
      const q = at((i + 1) / 8);
      const w = across.clone().multiplyScalar(0.012 * (1 - i / 9));
      tri(p.clone().sub(w), p.clone().add(w), q, V(0, 1, 0), [0.3, 0.32, 0.1], 1);
    }
  }
  const leaves = new THREE.BufferGeometry();
  leaves.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  leaves.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  leaves.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const nuts = merge([0, 1, 2, 3, 4].map((i) => shaded(new THREE.IcosahedronGeometry(0.055, 2).scale(1, 1.2, 1).translate(top.x + Math.cos(i * 1.3) * 0.085, top.y - 0.07 - (i % 2) * 0.04, top.z + Math.sin(i * 1.3) * 0.085), 0.6, 1)));
  return { trunk, leaves, nuts };
}
