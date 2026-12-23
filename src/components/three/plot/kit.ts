import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Small deterministic random generator, so the model is the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Gives a geometry vertex colours, darker towards its foot: the shade that gathers where things meet. */
export function shaded<T extends THREE.BufferGeometry>(g: T, foot = 1, head = 1): T {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const p = g.attributes.position;
  const c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) c.fill(foot + (head - foot) * ((p.getY(i) - min.y) / (max.y - min.y || 1)), i * 3, i * 3 + 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}

/** Box standing on y. Its texture runs at one scale whatever the size; `tile` 0 stretches one copy over each face. */
export function box(w: number, h: number, d: number, x = 0, y = 0, z = 0, tile = 1, foot = 1, head = 1) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (tile) {
    const uv = g.attributes.uv;
    const size = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let i = 0; i < 24; i++) {
      const [a, b] = size[i >> 2];
      uv.setXY(i, (uv.getX(i) * a + x * 0.37 + z * 0.61) / tile, (uv.getY(i) * b + y) / tile);
    }
  }
  return shaded(g.translate(x, y + h / 2, z), foot, head);
}

/** Thin square bar from a to b. */
export function bar(a: THREE.Vector3Tuple, b: THREE.Vector3Tuple, t: number) {
  const from = new THREE.Vector3(...a);
  const way = new THREE.Vector3(...b).sub(from);
  const g = new THREE.BoxGeometry(t, way.length(), t).translate(0, way.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.clone().normalize()));
  return shaded(g.translate(...a));
}

export const pipe = (r: number, h: number, x: number, y: number, z: number, sides = 10, r2 = r) => shaded(new THREE.CylinderGeometry(r2, r, h, sides).translate(x, y + h / 2, z));

/** Tube along points that narrows from r0 to r1, for trunks and branches. */
export function limb(points: THREE.Vector3[], r0: number, r1: number, sides = 8, steps = 10) {
  const curve = new THREE.CatmullRomCurve3(points);
  const g = new THREE.TubeGeometry(curve, steps, 1, sides);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  const at = new THREE.Vector3();
  const v = new THREE.Vector3();
  const length = curve.getLength();
  for (let i = 0; i < p.count; i++) {
    const t = Math.floor(i / (sides + 1)) / steps;
    curve.getPointAt(t, at);
    v.fromBufferAttribute(p, i).sub(at).multiplyScalar(r0 + (r1 - r0) * t).add(at);
    p.setXYZ(i, v.x, v.y, v.z);
    uv.setXY(i, uv.getY(i), t * length * 1.6);
  }
  return shaded(g, 0.6, 1);
}

export function merge(list: THREE.BufferGeometry[]) {
  const out = mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));
  list.forEach((g) => g.dispose());
  return out;
}

/** Collects flat leaf cards into one geometry, each lit as part of a rounded crown and not as a flat sheet. */
export class Cards {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];
  private col: number[] = [];

  add(centre: THREE.Vector3, facing: THREE.Vector3, light: THREE.Vector3, size: number, roll: number, shade: number, [u0, u1] = [0, 1], height = size) {
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), facing.clone().normalize());
    const spin = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), roll);
    const corner = (x: number, y: number) => new THREE.Vector3((x * size) / 2, (y * height) / 2, 0).applyQuaternion(spin).applyQuaternion(q).add(centre);
    const [a, b, c, d] = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    for (const [v, u, w] of [[a, u0, 0], [b, u1, 0], [c, u1, 1], [a, u0, 0], [c, u1, 1], [d, u0, 1]] as [THREE.Vector3, number, number][]) {
      this.pos.push(v.x, v.y, v.z);
      this.nor.push(light.x, light.y, light.z);
      this.uv.push(u, w);
      this.col.push(shade, shade, shade);
    }
  }

  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    return g;
  }
}
