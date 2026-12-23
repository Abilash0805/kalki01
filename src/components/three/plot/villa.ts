import * as THREE from 'three';
import { bar, box, merge, pipe } from './kit';

type Geo = THREE.BufferGeometry;
/** Material names used by the villa, each merged into one piece per building stage. */
export type Skin = 'plaster' | 'accent' | 'white' | 'concrete' | 'brick' | 'alu' | 'glass' | 'timber' | 'steel' | 'rust' | 'paver' | 'clearGlass' | 'lamp';
/** Times count from the foundation (`f`) or the finished house (`h`) of whichever villa uses the stage. */
export interface Stage {
  after: 'f' | 'h';
  from: number;
  to: number;
  mode: 'rise' | 'drop' | 'grow';
  y: number; // height the stage grows from
  until?: number; // counted from the finished house
  skins: Partial<Record<Skin, Geo[]>>;
}

export const VW = 2.75;
export const VD = 2.7;

/** Window facing +z at the origin: sill, frame, panes and the sunshade above, then turned and moved into place. */
function windowInto(s: Stage['skins'], x: number, y: number, z: number, w: number, h: number, o: { turn?: number; bars?: number; shade?: boolean; door?: boolean } = {}) {
  const put = (skin: Skin, g: Geo) => (s[skin] ??= []).push(g.rotateY(o.turn ?? 0).translate(x, y, z));
  const f = 0.035;
  put('glass', box(w, h, 0.02, 0, 0, 0.008, 0));
  put('alu', box(w + f, f, 0.06, 0, h - f / 2, 0.02));
  put('alu', box(w + f, f, 0.06, 0, -f / 2, 0.02));
  const n = o.bars ?? Math.max(2, Math.round(w / 0.4));
  for (let i = 0; i <= n; i++) put('alu', box(i % n ? 0.022 : f, h, i % n ? 0.045 : 0.06, -w / 2 + (w * i) / n, 0, 0.02));
  if (!o.door) put('white', box(w + 0.12, 0.035, 0.1, 0, -0.05, 0.03));
  if (o.shade) put('white', box(w + 0.22, 0.04, 0.24, 0, h + 0.05, 0.1, 1, 0.75, 1));
}

/** Railing between two points: posts, a handrail and glass between. */
function railInto(s: Stage['skins'], a: [number, number], b: [number, number], y: number, h = 0.27) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
  const put = (skin: Skin, g: Geo) => (s[skin] ??= []).push(g.rotateY(turn).translate((a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2));
  put('steel', box(len + 0.02, 0.022, 0.03, 0, h, 0));
  const n = Math.max(1, Math.round(len / 0.5));
  for (let i = 0; i <= n; i++) put('steel', box(0.02, h, 0.02, -len / 2 + (len * i) / n, 0, 0));
  put('clearGlass', box(len, h - 0.06, 0.012, 0, 0.03, 0, 0));
}

/** Every stage of one villa, from plinth to rooftop water tank. The front faces +z. */
export function villaStages(flip: number, home: boolean): Stage[] {
  const up = VW * 0.66; // the upper floor is narrower and steps out over the entrance
  const ux = (-flip * (VW - up)) / 2;
  const w2 = VW / 2;
  const d2 = VD / 2;
  const front = d2 + 0.225; // face of the upper floor
  const cols = (y: number, h: number, upper: boolean) => {
    const c: Geo[] = [];
    const r: Geo[] = [];
    for (const cx of [-1, 0, 1]) for (const cz of [-1, 0, 1]) {
      if (upper && cx * flip > 0) continue;
      const [x, z] = [cx * (w2 - 0.12), cz * (d2 - 0.12)];
      c.push(box(0.12, h, 0.12, x, y, z, 0.8, 0.8, 1));
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) r.push(pipe(0.007, 0.2, x + a * 0.035, y + h, z + b * 0.035, 4));
    }
    return { concrete: c, rust: r };
  };
  const stages: Stage[] = [];
  const add = (after: Stage['after'], from: number, len: number, mode: Stage['mode'], y: number, skins: Stage['skins'], until?: number) => stages.push({ after, from, to: from + len, mode, y, skins, until });

  add('f', 0, 0.05, 'rise', 0, { concrete: [box(VW + 0.16, 0.15, VD + 0.16, 0, 0, 0, 1, 0.6, 0.95)] });
  add('f', 0.05, 0.05, 'rise', 0.14, cols(0, 1, false), 0.05);
  add('f', 0.09, 0.04, 'drop', 1.14, { concrete: [box(VW, 0.1, VD, 0, 0, 0, 1, 0.8, 1)] });
  add('f', 0.1, 0.05, 'rise', 0.14, {
    brick: [box(VW - 0.12, 0.62, 0.08, 0, 0, -d2 + 0.1, 0.42), box(0.08, 0.98, VD - 0.2, -w2 + 0.1, 0, 0, 0.42), box(0.08, 0.98, VD - 0.2, w2 - 0.1, 0, 0, 0.42), box(0.7, 0.98, 0.08, -0.95, 0, d2 - 0.1, 0.42), box(0.55, 0.98, 0.08, 1, 0, d2 - 0.1, 0.42), box(VW - 0.2, 0.3, 0.08, 0, 0, d2 - 0.1, 0.42)],
  }, 0.06);
  add('f', 0.11, 0.04, 'rise', 1.24, cols(0, 0.95, true), 0.085);
  add('f', 0.14, 0.04, 'rise', 1.24, {
    brick: [box(up - 0.1, 0.92, 0.08, ux, 0, -d2 + 0.1, 0.42), box(0.08, 0.92, VD - 0.2, ux - up / 2 + 0.1, 0, 0, 0.42), box(0.08, 0.92, VD - 0.2, ux + up / 2 - 0.1, 0, 0, 0.42), box(up - 0.1, 0.35, 0.08, ux, 0, d2 - 0.1, 0.42)],
  }, 0.085);

  // Scaffolding along the front and one side while the walls go up
  const poles: Geo[] = [];
  const boards: Geo[] = [];
  const zf = d2 + 0.42;
  for (let k = 0; k <= 5; k++) {
    const x = -w2 - 0.05 + (k * (VW + 0.1)) / 5;
    for (const z of [zf, zf - 0.2]) poles.push(pipe(0.013, 2.35, x, 0, z, 5));
    if (k < 5) poles.push(bar([x, k % 2 ? 0.1 : 1, zf], [x + (VW + 0.1) / 5, k % 2 ? 1 : 0.1, zf], 0.014));
  }
  for (const y of [0.72, 1.42, 2.1]) {
    for (const z of [zf, zf - 0.2]) poles.push(bar([-w2 - 0.1, y, z], [w2 + 0.1, y, z], 0.018));
    boards.push(box(VW + 0.1, 0.02, 0.17, 0, y + 0.01, zf - 0.1, 0.6));
  }
  add('f', 0.1, 0.06, 'rise', 0, { steel: poles, timber: boards }, 0.075);

  // Plastered walls, then the roof
  add('h', 0, 0.06, 'rise', 0.13, { plaster: [box(VW - 0.05, 1.02, VD - 0.05, 0, 0, -0.02, 1.6, 0.66, 0.95)] });
  add('h', 0.04, 0.05, 'rise', 1.23, { accent: [box(up + 0.1, 1.04, VD + 0.25, ux, 0, 0.1, 1.6, 0.86, 1)] });
  const edge = [up + 0.4, VD + 0.6];
  const roof: Stage['skins'] = {
    white: [box(edge[0], 0.1, edge[1], ux, 0, 0.12, 1.6, 0.7, 1), box(edge[0], 0.1, 0.05, ux, 0.1, 0.12 + edge[1] / 2 - 0.025), box(edge[0], 0.1, 0.05, ux, 0.1, 0.12 - edge[1] / 2 + 0.025), box(0.05, 0.1, edge[1], ux - edge[0] / 2 + 0.025, 0.1, 0.12), box(0.05, 0.1, edge[1], ux + edge[0] / 2 - 0.025, 0.1, 0.12)],
    concrete: [box(edge[0] - 0.1, 0.02, edge[1] - 0.1, ux, 0.1, 0.12, 1, 0.8, 0.8)],
  };
  add('h', 0.08, 0.04, 'drop', 2.26, roof);

  // Everything fixed to the walls
  const fit: Stage['skins'] = {};
  const put = (skin: Skin, ...g: Geo[]) => (fit[skin] ??= []).push(...g);
  windowInto(fit, ux + flip * 0.2, 1.4, front + 0.005, up * 0.55, 0.66, { bars: 4 });
  windowInto(fit, -flip * 0.62, 0.32, d2 - 0.045, 1.15, 0.68, { bars: 4 });
  for (const s of [-1, 1]) windowInto(fit, s * (w2 - 0.025), 0.45, -0.25, 0.8, 0.52, { turn: (s * Math.PI) / 2, shade: true });
  windowInto(fit, ux - flip * (up / 2 + 0.05), 1.5, -0.3, 0.7, 0.5, { turn: (-flip * Math.PI) / 2, shade: true });
  windowInto(fit, ux - 0.45, 1.46, -d2 - 0.025, 0.5, 0.56, { turn: Math.PI, shade: true });
  windowInto(fit, ux + 0.38, 1.27, -d2 - 0.025, 0.72, 0.84, { turn: Math.PI, door: true });
  windowInto(fit, -flip * 0.5, 0.17, -d2 - 0.045, 1.3, 0.78, { turn: Math.PI, door: true });
  // Slatted timber panel beside the upper window
  for (let k = 0; k < 9; k++) put('timber', box(0.045, 1.0, 0.045, ux - flip * (up / 2 - 0.09) + flip * k * 0.062, 1.24, front + 0.02, 0.5, 0.8, 1));
  // Terrace beside the upper floor, and the garden balcony
  const tx = flip * (up / 2 - (VW - up) / 2 + 0.06);
  const te = flip * (w2 - 0.05);
  put('paver', box(VW - up - 0.05, 0.015, VD - 0.06, flip * (up / 2), 1.24, 0, 0.8, 0.9, 0.9));
  railInto(fit, [tx, d2 - 0.06], [te, d2 - 0.06], 1.25);
  railInto(fit, [te, d2 - 0.06], [te, -d2 + 0.06], 1.25);
  put('white', box(1.14, 0.07, 0.44, ux + 0.36, 1.17, -d2 - 0.2, 1, 0.7, 1));
  railInto(fit, [ux - 0.19, -d2 - 0.4], [ux + 0.91, -d2 - 0.4], 1.24);
  // String course and plinth band
  put('white', box(VW + 0.01, 0.06, VD + 0.01, 0, 1.14, -0.01, 1.6, 0.8, 1));
  // On the roof: stair head, water tank, pipes
  put('white', box(0.72, 0.46, 0.86, ux - flip * 0.42, 2.36, -0.72, 1.6, 0.75, 1));
  put('white', box(0.84, 0.05, 0.98, ux - flip * 0.42, 2.82, -0.72));
  put('white', box(0.44, 0.12, 0.44, ux + flip * 0.45, 2.36, -0.8));
  put('alu', pipe(0.19, 0.36, ux + flip * 0.45, 2.48, -0.8, 18), pipe(0.19, 0.07, ux + flip * 0.45, 2.84, -0.8, 18, 0.07), pipe(0.2, 0.02, ux + flip * 0.45, 2.58, -0.8, 18), pipe(0.2, 0.02, ux + flip * 0.45, 2.7, -0.8, 18));
  put('white', pipe(0.018, 2.3, -flip * (w2 - 0.12), 0.1, -d2 - 0.03, 6));
  if (!home) {
    put('timber', box(0.4, 0.78, 0.04, flip * 0.5, 0.15, d2 - 0.03, 0.5, 0.85, 1));
    put('steel', box(0.02, 0.18, 0.03, flip * 0.5 + 0.14, 0.44, d2 + 0.005));
  }
  // Entrance: frame, canopy, wall lamp, steps
  const dx = home ? 0.5 : flip * 0.5;
  put('alu', box(0.5, 0.04, 0.08, dx, 0.94, d2 - 0.02), box(0.035, 0.84, 0.08, dx - 0.235, 0.12, d2 - 0.02), box(0.035, 0.84, 0.08, dx + 0.235, 0.12, d2 - 0.02));
  put('white', box(1.0, 0.05, 0.5, dx, 1.06, d2 + 0.2, 1, 0.65, 1));
  put('lamp', box(0.05, 0.11, 0.045, dx + 0.33, 0.68, d2 - 0.02));
  put('alu', box(0.065, 0.02, 0.06, dx + 0.33, 0.79, d2 - 0.015), box(0.065, 0.02, 0.06, dx + 0.33, 0.66, d2 - 0.015));
  put('paver', box(0.86, 0.08, 0.34, dx, 0, d2 + 0.24, 0.5, 0.7, 1), box(0.7, 0.13, 0.17, dx, 0, d2 + 0.12, 0.5, 0.7, 1));
  add('h', 0.09, 0.04, 'rise', 0, fit);
  return stages.map((s) => ({ ...s, skins: Object.fromEntries(Object.entries(s.skins).map(([k, g]) => [k, [merge(g as Geo[])]])) }));
}

const profile = (pts: [number, number][]) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
const pull = (pts: [number, number][], depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(profile(pts), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3 }).translate(0, 0, -depth / 2);
  const c = new Float32Array(g.attributes.position.count * 3).fill(1);
  return g.setAttribute('color', new THREE.BufferAttribute(c, 3)) as THREE.BufferGeometry;
};

/** Hatchback a unit long, facing +x. */
export function carParts() {
  const wheel = (x: number, z: number, r: number, w: number) => {
    const g = pipe(r, w, 0, -w / 2, 0, 20).rotateX(Math.PI / 2);
    return g.translate(x, 0.082, z);
  };
  const wheels: Geo[] = [];
  const hubs: Geo[] = [];
  for (const x of [-0.29, 0.3]) for (const z of [-0.185, 0.185]) {
    wheels.push(wheel(x, z, 0.082, 0.06));
    hubs.push(wheel(x, z * 1.03, 0.05, 0.06));
  }
  return {
    paint: merge([
      pull([[-0.475, 0.085], [-0.49, 0.2], [-0.47, 0.27], [-0.4, 0.285], [0.17, 0.27], [0.36, 0.235], [0.455, 0.2], [0.48, 0.15], [0.475, 0.08]], 0.34, 0.035),
      pull([[-0.36, 0.392], [-0.28, 0.412], [-0.02, 0.41], [0.06, 0.392]], 0.25, 0.012),
      ...[-1, 1].flatMap((s) => [bar([0.05, 0.395, s * 0.145], [0.21, 0.27, s * 0.165], 0.018), bar([-0.1, 0.4, s * 0.15], [-0.1, 0.27, s * 0.172], 0.018), bar([-0.36, 0.39, s * 0.145], [-0.43, 0.28, s * 0.165], 0.03)]),
    ]),
    cabin: pull([[-0.43, 0.27], [-0.36, 0.395], [-0.28, 0.405], [-0.02, 0.403], [0.06, 0.388], [0.21, 0.262]], 0.3, 0.03),
    dark: merge([...wheels, box(0.9, 0.05, 0.33, 0, 0.055, 0)]),
    hubs: merge(hubs),
    lamps: merge([-1, 1].map((s) => box(0.03, 0.035, 0.08, 0.462, 0.185, s * 0.12))),
    tail: merge([-1, 1].map((s) => box(0.02, 0.045, 0.06, -0.488, 0.215, s * 0.135))),
  };
}

/** Road roller about a unit long, facing +x. */
export function rollerParts() {
  const drum = (x: number, r: number, w: number) => pipe(r, w, 0, -w / 2, 0, 24).rotateX(Math.PI / 2).translate(x, r, 0);
  return {
    body: merge([box(0.5, 0.17, 0.3, -0.27, 0.17, 0), box(0.2, 0.08, 0.26, -0.42, 0.34, 0), box(0.4, 0.05, 0.4, 0.27, 0.3, 0), ...[-1, 1].map((s) => box(0.1, 0.2, 0.03, 0.27, 0.12, s * 0.205)), box(0.42, 0.03, 0.38, -0.16, 0.72, 0)]),
    dark: merge([...[-1, 1].map((s) => drum(-0.32, 0.16, 0.1).translate(0, 0, s * 0.18)), box(0.14, 0.1, 0.16, -0.17, 0.34, 0), box(0.03, 0.18, 0.16, -0.24, 0.34, 0), ...[-1, 1].flatMap((s) => [bar([-0.34, 0.34, s * 0.16], [-0.34, 0.72, s * 0.16], 0.018), bar([0.02, 0.32, s * 0.16], [0.02, 0.72, s * 0.16], 0.018)]), bar([0.02, 0.34, 0], [-0.05, 0.48, 0], 0.02)]),
    drum: drum(0.27, 0.17, 0.37),
  };
}

/** Tower crane in two parts: the mast, and the jib that turns on top of it. */
export function craneParts(height: number) {
  const mast: Geo[] = [];
  const r = 0.13;
  const corners: [number, number][] = [[-r, -r], [r, -r], [r, r], [-r, r]];
  for (const [x, z] of corners) mast.push(bar([x, 0, z], [x, height, z], 0.032));
  const step = 0.3;
  for (let k = 0; k < Math.floor(height / step); k++) for (let c = 0; c < 4; c++) {
    const [a, b] = [corners[c], corners[(c + 1) % 4]];
    mast.push(bar([a[0], k * step, a[1]], [b[0], k * step, b[1]], 0.016), bar([a[0], k * step, a[1]], [b[0], (k + 1) * step, b[1]], 0.016));
  }
  const jib: Geo[] = [box(0.36, 0.16, 0.36, 0, 0, 0)];
  const chord = (x0: number, x1: number) => {
    for (const z of [-0.1, 0.1]) jib.push(bar([x0, 0.2, z], [x1, 0.2, z], 0.024));
    jib.push(bar([x0, 0.4, 0], [x1, 0.4, 0], 0.026));
    for (let x = x0; x < x1 - 0.01; x += 0.25) for (const z of [-0.1, 0.1]) {
      const n = Math.min(x1, x + 0.25);
      jib.push(bar([x, 0.2, z], [(x + n) / 2, 0.4, 0], 0.013), bar([(x + n) / 2, 0.4, 0], [n, 0.2, z], 0.013), bar([x, 0.2, -z], [n, 0.2, z], 0.01));
    }
  };
  chord(0.15, 5);
  chord(-1.5, -0.15);
  jib.push(bar([-0.1, 0.16, 0], [0, 0.95, 0], 0.035), bar([0.1, 0.16, 0], [0, 0.95, 0], 0.035));
  const dark: Geo[] = [bar([0, 0.94, 0], [3.4, 0.42, 0], 0.012), bar([0, 0.94, 0], [-1.35, 0.42, 0], 0.012), box(0.14, 0.05, 0.2, 3.6, 0.13, 0)];
  const cab = [box(0.2, 0.24, 0.2, 0.22, -0.04, 0.24, 0)];
  const weight = [box(0.46, 0.4, 0.26, -1.25, -0.2, 0)];
  return { mast: merge(mast), jib: merge(jib), dark: merge(dark), cab: merge(cab), weight: merge(weight) };
}
