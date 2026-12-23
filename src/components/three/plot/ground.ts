import * as THREE from 'three';
import { seeded } from './kit';
import type { PlotTextures } from './assets';

export const W = 21;
export const D = 13.6;
const R = 0.5;

/** How far the land has come. Shared by the soil, the grass and every blade standing on it. */
export interface LandState {
  /** 0..1: diggers strip the wild grass from one end to the other. */
  uClear: { value: number };
  /** 0..1: lawns are laid once the homes stand. */
  uLawn: { value: number };
}

/** Points round the edge of the site, with the outward direction at each. */
function outline(step: number) {
  const pts: { x: number; z: number; nx: number; nz: number; s: number }[] = [];
  let s = 0;
  const push = (x: number, z: number, nx: number, nz: number) => {
    const last = pts[pts.length - 1];
    if (last) s += Math.hypot(x - last.x, z - last.z);
    pts.push({ x, z, nx, nz, s });
  };
  const hx = W / 2;
  const hz = D / 2;
  const line = (ax: number, az: number, bx: number, bz: number, nx: number, nz: number) => {
    const n = Math.round(Math.hypot(bx - ax, bz - az) / step);
    for (let i = 0; i < n; i++) push(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n, nx, nz);
  };
  // Quarter turn round a corner's centre, clockwise seen from above
  const corner = (cx: number, cz: number, from: number) => {
    for (let i = 0; i < 6; i++) {
      const a = from - (i / 6) * (Math.PI / 2);
      push(cx + Math.cos(a) * R, cz + Math.sin(a) * R, Math.cos(a), Math.sin(a));
    }
  };
  line(-hx + R, hz, hx - R, hz, 0, 1);
  corner(hx - R, hz - R, Math.PI / 2);
  line(hx, hz - R, hx, -hz + R, 1, 0);
  corner(hx - R, -hz + R, 0);
  line(hx - R, -hz, -hx + R, -hz, 0, -1);
  corner(-hx + R, -hz + R, -Math.PI / 2);
  line(-hx, -hz + R, -hx, hz - R, -1, 0);
  corner(-hx + R, hz - R, Math.PI);
  const first = pts[0];
  push(first.x, first.z, first.nx, first.nz);
  return pts;
}

/** The cut faces of the block of earth: dark topsoil over red soil, crumbling towards the bottom. */
export function earthGeometry() {
  const rnd = seeded(5);
  const waves = Array.from({ length: 7 }, (_, i) => ({ f: 0.5 + i * 0.9 + rnd() * 0.4, p: rnd() * 6.28, a: 1 / (1.4 + i) }));
  const ring = outline(0.16);
  const length = ring[ring.length - 1].s;
  const wave = (s: number, k: number) => waves.reduce((v, w) => v + w.a * Math.sin(Math.round((w.f * length) / 6.28) * (6.28 / length) * s + w.p * k), 0);
  const rows = [0, 0.05, 0.13, 0.24, 0.4, 0.58, 0.76, 0.92, 1.04, 1.12];
  const pos: number[] = [];
  const uv: number[] = [];
  const col: number[] = [];
  const index: number[] = [];
  rows.forEach((d, r) => {
    const t = r / (rows.length - 1);
    ring.forEach((p, i) => {
      const same = i === ring.length - 1 ? 0 : i; // the last point closes the ring on the first
      const rough = r ? wave(ring[same].s, 1 + r * 0.7) * 0.04 + (seeded(same * 97 + r * 7919 + 3)() - 0.5) * 0.085 : 0;
      const tuck = t > 0.55 ? (t - 0.55) * 0.75 : 0;
      const out = (r ? 0.015 : 0) + rough - tuck;
      const down = t > 0.5 ? (wave(ring[same].s, 2.3) * 0.09 + (seeded(same * 31 + 11)() - 0.5) * 0.1) * (t - 0.5) * 2 : 0;
      pos.push(p.x + p.nx * out, -d + down, p.z + p.nz * out);
      uv.push(p.s / 1.7, -d / 1.7);
      const band = d < 0.15 ? [0.4, 0.34, 0.28] : d < 0.3 ? [0.72, 0.6, 0.5] : [1.12 - t * 0.42, 0.98 - t * 0.42, 0.86 - t * 0.4];
      const k = 0.92 + rough * 3;
      col.push(band[0] * k, band[1] * k, band[2] * k);
    });
  });
  const n = ring.length;
  for (let r = 0; r < rows.length - 1; r++) for (let i = 0; i < n - 1; i++) {
    const a = r * n + i;
    index.push(a, a + n, a + 1, a + 1, a + n, a + n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export function topGeometry() {
  const s = new THREE.Shape(outline(0.4).map((p) => new THREE.Vector2(p.x, -p.z)));
  const g = new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) * 0.4, -p.getZ(i) * 0.4);
  return g;
}

const NOISE = /* glsl */ `
float kfHash(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float kfNoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(kfHash(i), kfHash(i + vec2(1, 0)), f.x), mix(kfHash(i + vec2(0, 1)), kfHash(i + vec2(1, 1)), f.x), f.y); }
float kfFbm(vec2 p){ return kfNoise(p) * .5 + kfNoise(p * 2.1 + 3.7) * .28 + kfNoise(p * 4.7 + 9.1) * .22; }
// The diggers leave a ragged strip of field standing round the rim
float kfCleared(vec2 p, float clear){ vec2 e = vec2(${(W / 2).toFixed(2)}, ${(D / 2).toFixed(2)}) - abs(p);
  float rim = smoothstep(.12, .5, min(e.x + step(abs(p.y), 1.35) * 2., e.y) + (kfFbm(p * 2.3) - .5) * .5);
  return rim * smoothstep(0., .12, clear * 1.2 - (p.x / ${W.toFixed(1)} + .5) - (kfFbm(p * .9) - .5) * .22); }
`;

/** Ground that is wild grass, then stripped red earth, then lawn. */
export function groundMaterial(tex: PlotTextures, state: LandState) {
  const m = new THREE.MeshStandardMaterial({ map: tex.grass, normalMap: tex['grass-n'], roughness: 0.96, normalScale: new THREE.Vector2(0.9, 0.9) });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, state, { tDirt: { value: tex.dirt } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 kfP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nkfP = position.xz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec2 kfP; uniform float uClear; uniform float uLawn; uniform sampler2D tDirt;${NOISE}`)
      .replace('#include <map_fragment>', /* glsl */ `
        vec3 a = texture2D(map, vMapUv).rgb;
        vec3 b = texture2D(map, mat2(.8, -.6, .6, .8) * vMapUv * .37).rgb;
        float big = kfFbm(kfP * .55), mid = kfFbm(kfP * 1.7 + 5.);
        vec3 wild = mix(a, b, .4) * mix(vec3(.62, .72, .34), vec3(1.05, .98, .55), big);
        float luma = dot(a, vec3(.33));
        vec3 lawn = mix(vec3(.1, .185, .035), vec3(.3, .37, .1), clamp(luma * 1.7 + (mid - .5) * .9, 0., 1.)) * (.55 + luma * 1.5) * mix(vec3(1.), vec3(1.2, 1.02, .8), smoothstep(.5, .75, big));
        vec3 dirt = texture2D(tDirt, vMapUv * .9).rgb * mix(vec3(.62, .52, .46), vec3(1.2, 1.08, .97), mid) * (.78 + big * .45);
        // Tyre tracks where the trucks run beside the road and along the back of the plots
        float lane = min(abs(abs(kfP.y) - 1.75 - sin(kfP.x * .5) * .1), abs(abs(kfP.y) - 4.6 - sin(kfP.x * .37 + 1.) * .5));
        float rut = smoothstep(.09, .04, abs(lane - .17)) * (.55 + .45 * sin(kfP.x * 46.)) * smoothstep(.3, .55, mid);
        dirt *= 1. - rut * .26;
        float bare = smoothstep(.56, .7, big + (luma - .3) * .35) * .85;
        float stripped = kfCleared(kfP, uClear);
        float laid = smoothstep(0., .25, uLawn * 1.25 - mid * .9 + .1) * step(.001, uLawn);
        diffuseColor.rgb *= mix(mix(mix(wild, dirt, bare), dirt, stripped), lawn, laid);`);
  };
  return m;
}

/** Grass blades that stand while their ground is grass. `lawn` picks which grass they belong to. */
export function bladeMaterial(tex: PlotTextures, state: LandState, lawn: boolean) {
  const m = new THREE.MeshStandardMaterial({ map: tex.tufts, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.9, vertexColors: true, color: new THREE.Color().setRGB(lawn ? 1.25 : 1.75, lawn ? 1.75 : 1.7, lawn ? 0.75 : 0.95) });
  keepNormals(m, (s) => {
    Object.assign(s.uniforms, state);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nuniform float uClear; uniform float uLawn;${NOISE}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec2 kfAt = instanceMatrix[3].xz; transformed *= ${lawn ? 'smoothstep(.45, 1., uLawn)' : '1. - kfCleared(kfAt, uClear)'};`);
  });
  return m;
}

/** Leaf cards carry the crown's normals, so the back of a card must not be flipped. */
export function keepNormals(m: THREE.MeshStandardMaterial, more?: (s: THREE.WebGLProgramParametersWithUniforms) => void) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
    more?.(s);
  };
  // Shaders are shared between materials whose settings match, so tell these apart
  m.customProgramCacheKey = () => `kf-${more ? more.toString().length + m.color.getHexString() : 'leaf'}`;
  return m;
}
