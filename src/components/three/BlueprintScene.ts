import * as THREE from 'three';
import type { MotionLevel } from '@/lib/motionLevel';
import { GOPURAM_HEIGHT, gopuramGeometry } from './gopuram';
import { breathe, createStage, easeInOut, easeOut, span } from './stage';

export type Blueprint = 'tower' | 'villa' | 'plots' | 'gopuram' | 'pin';

const GOLD = '#f0c04a';

/** Glowing line drawing of a structure in 3D. A scan plane rises and draws it, then
 *  the drawing turns slowly and leans toward the pointer. When calm, it only sways. */
export async function createBlueprintScene(canvas: HTMLCanvasElement, kind: Blueprint, level: MotionLevel) {
  const calm = level === 'calm';
  const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const line = new THREE.LineBasicMaterial({ color: GOLD, clippingPlanes: [clip], transparent: true, opacity: 0.95 });
  const thin = new THREE.LineBasicMaterial({ color: GOLD, clippingPlanes: [clip], transparent: true, opacity: 0.38 });
  const face = new THREE.MeshBasicMaterial({ color: '#3a2d17', clippingPlanes: [clip], transparent: true, opacity: 0.55, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: THREE.DoubleSide });
  const lit = new THREE.MeshBasicMaterial({ color: '#ffcf5e', clippingPlanes: [clip], transparent: true, opacity: 0.8 });
  const model = new THREE.Group();
  const moving: ((t: number) => void)[] = [];
  const sways = kind === 'villa' || kind === 'gopuram';
  const reach = kind === 'plots' ? 1.22 : kind === 'tower' ? 1.08 : kind === 'gopuram' ? 1.24 : 1;
  const eye = kind === 'gopuram' ? 0.3 : 1; // a gopuram is seen from nearer the ground, so it towers
  let top = 7;

  const stage = createStage(canvas, {
    fov: 30,
    still: level === 'still',
    update({ time, px, py, width, height }) {
      const s = easeInOut(span(time, 0.3, 3));
      clip.constant = -0.05 + s * (top + 0.3);
      scan.position.y = clip.constant;
      scanMat.opacity = 0.32 * Math.sin(Math.PI * span(time, 0.3, 3.1));
      ring.material.opacity = scanMat.opacity * 2.4;
      // Things with a front sway around it; the rest turn all the way round
      model.rotation.y = (sways ? -0.5 + Math.sin(time * 0.28) * (calm ? 0.25 : 0.55) : 0.65 + (calm ? Math.sin(time * 0.28) * 0.25 : time * 0.13)) + px * 0.35 - (1 - easeOut(span(time, 0, 3))) * (calm ? 0.3 : 1.4);
      model.rotation.x = py * 0.07;
      moving.forEach((m) => m(time));
      const wide = width > height * 1.25 && width > 900;
      // Narrow canvases crop the sides, so step back until the whole model fits
      const back = Math.max(1, (wide ? 1.9 : 1.05) / camera.aspect) * reach;
      camera.position.set(0, top * 0.42 + (top * 0.08 + 6.2) * back * eye, 17.5 * back);
      camera.lookAt(0, top * 0.42, 0);
      if (wide) camera.setViewOffset(width, height, -width * 0.25, -height * 0.04, width, height);
      else camera.clearViewOffset();
    },
  });
  const { renderer, scene, camera } = stage;
  renderer.localClippingEnabled = true;
  await breathe();
  scene.add(model);

  const wire = (parent: THREE.Object3D, g: THREE.BufferGeometry, x: number, y: number, z: number, m: THREE.LineBasicMaterial = line, solid = true) => {
    const o = new THREE.Group();
    if (solid) o.add(new THREE.Mesh(g, face));
    o.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 25), m));
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const box = (w: number, h: number, d: number, x: number, y: number, z: number, m?: THREE.LineBasicMaterial, solid = true, parent: THREE.Object3D = model) =>
    wire(parent, new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0), x, y, z, m, solid);
  const glow = (w: number, h: number, d: number, x: number, y: number, z: number, parent: THREE.Object3D = model) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), lit);
    m.position.set(x, y, z);
    parent.add(m);
  };
  const grid = new THREE.GridHelper(11, 22, GOLD, GOLD);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  model.add(grid);

  const villa = (x: number, z: number, k: number, parent: THREE.Object3D = model) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(k);
    parent.add(g);
    box(4.4, 0.2, 4, 0, 0, 0, line, true, g);
    box(4, 1.7, 3.4, 0, 0.2, 0, line, true, g);
    box(2.9, 1.7, 3.8, -0.55, 1.9, 0.2, line, true, g);
    box(3.5, 0.18, 4.5, -0.55, 3.6, 0.25, line, true, g);
    box(0.9, 0.5, 0.05, 1.45, 1.9, 1.6, thin, false, g);
    for (const [w, h, a, b] of [[1.5, 1, -0.2, 2.75], [0.45, 1.3, -1.5, 2.75]]) glow(w, h, 0.05, a, b, 2.12, g);
    glow(1.5, 1, 0.05, -0.9, 1.05, 1.72, g);
    box(0.65, 1.3, 0.06, 0.95, 0.2, 1.72, line, true, g);
    glow(0.05, 0.9, 1.4, 2.02, 1.1, -0.2, g);
    glow(0.05, 0.9, 1.2, -2.02, 2.8, 0.3, g);
    glow(0.05, 0.8, 0.9, -2.02, 1.1, -0.5, g);
    // Window bars, balcony rail and roof tank
    for (const a of [-0.2, -0.57, 0.17]) box(0.03, 1, 0.08, a, 2.25, 2.14, line, false, g);
    box(1.7, 0.45, 0.6, -0.2, 1.9, 2.4, line, false, g);
    for (let i = 0; i < 6; i++) box(0.02, 0.45, 0.02, -0.98 + i * 0.31, 1.9, 2.68, thin, false, g);
    box(0.8, 0.55, 0.8, -1.3, 3.78, -0.9, line, true, g);
    for (const a of [0, 1, 2]) box(1.1 + a * 0.25, 0.07, 0.3, 0.95, 0.14 - a * 0.07, 2 + a * 0.28, thin, false, g);
  };

  if (kind === 'tower') {
    top = 7.6;
    for (let i = 0; i < 9; i++) {
      box(3, 0.1, 3, -0.9, i * 0.72, 0, line);
      if (i < 8) {
        for (const a of [-1.4, 0, 1.4]) for (const b of [-1.4, 1.4]) box(0.12, 0.62, 0.12, -0.9 + a, i * 0.72 + 0.1, b, thin, false);
        if (i % 3 !== 2) glow(0.75, 0.34, 0.03, -1.6 + (i % 2) * 1.4, i * 0.72 + 0.4, 1.48);
        if (i % 2) glow(0.03, 0.34, 0.75, 0.58, i * 0.72 + 0.4, -0.6);
      }
    }
    for (let i = 0; i < 14; i++) box(0.4, 0.5, 0.4, 2.3, i * 0.5, 0, i % 2 ? thin : line, false);
    const jib = new THREE.Group();
    jib.position.set(2.3, 7.05, 0);
    model.add(jib);
    for (let i = 0; i < 12; i++) box(0.46, 0.3, 0.26, -4.2 + i * 0.46, 0, 0, i % 2 ? thin : line, false, jib);
    box(0.6, 0.5, 0.5, 1.4, -0.35, 0, line, true, jib);
    const hook = new THREE.Group();
    hook.position.x = -3;
    jib.add(hook);
    box(0.02, 1.3, 0.02, 0, -1.3, 0, line, false, hook);
    box(0.9, 0.12, 0.3, 0, -1.4, 0, line, true, hook);
    moving.push((t) => {
      jib.rotation.y = Math.sin(t * 0.35) * 0.9;
      hook.position.x = -2.7 + Math.sin(t * 0.6);
    });
  } else if (kind === 'villa') {
    top = 5.75;
    villa(0, 0, 1.35);
  } else if (kind === 'plots') {
    top = 2.6;
    box(10.6, 0.05, 1.5, 0, 0, 0, line);
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) {
      const x = (i - 1) * 3.5;
      box(3.2, 0.08, 3.9, x, 0, s * 2.95, line);
      if ((i + (s > 0 ? 1 : 0)) % 2 === 0) villa(x, s * 2.95, 0.6);
      for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.14, 0.5, 0.14, x + a * 1.6, 0, s * 2.95 + b * 1.95, line, false);
    }
  } else if (kind === 'gopuram') {
    top = GOPURAM_HEIGHT;
    const g = await gopuramGeometry();
    const carving = thin.clone();
    carving.clippingPlanes = [clip]; // clone() copies the plane, and this one moves
    carving.opacity = 0.55;
    // Faces first, so they hide the lines behind them and the carving stays readable
    [new THREE.Mesh(g.faces, face), new THREE.Mesh(g.lights, lit), new THREE.LineSegments(g.fine, carving), new THREE.LineSegments(g.strong, line)].forEach((o, i) => {
      o.renderOrder = i + 1;
      model.add(o);
    });
  } else {
    top = 6;
    for (const [x, z, h] of [[-3.4, -2.6, 1.3], [-1.6, -3.4, 2], [2.6, -3, 1.6], [3.6, 0.8, 1], [-3.6, 1.4, 0.8], [2.2, 3.3, 0.9], [-1.5, 3.5, 1.2]]) box(1.3, h, 1.3, x, 0, z, thin);
    const pin = new THREE.Group();
    model.add(pin);
    const pts = [[0, 0], [0.35, 0.75], [0.95, 1.7], [1.3, 2.5], [1.3, 3.2], [0.95, 3.9], [0.4, 4.25], [0, 4.3]].map(([a, b]) => new THREE.Vector2(a, b));
    wire(pin, new THREE.LatheGeometry(pts, 14), 0, 0, 0, line).children[1].removeFromParent();
    const lathe = pin.children[0];
    lathe.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.LatheGeometry(pts, 14)), thin));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), lit);
    ball.position.y = 2.85;
    pin.add(ball);
    const rings = [0, 1, 2].map(() => {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, side: THREE.DoubleSide }));
      r.position.y = 0.03;
      model.add(r);
      return r;
    });
    moving.push((t) => {
      pin.position.y = 0.45 + Math.sin(t * 1.7) * 0.22;
      pin.rotation.y = -t * 0.5;
      rings.forEach((r, i) => {
        const k = (t * 0.35 + i / 3) % 1;
        r.scale.setScalar(0.3 + k * 4);
        r.material.opacity = (1 - k) * 0.8;
      });
    });
  }

  const scanMat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const scan = new THREE.Group();
  scan.add(new THREE.Mesh(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2), scanMat));
  const ring = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(9, 8).rotateX(-Math.PI / 2)), new THREE.LineBasicMaterial({ color: '#ffe9a8', transparent: true }));
  scan.add(ring);
  model.add(scan);

  await breathe();
  await stage.start();
  return stage;
}
