import * as THREE from 'three';
import type { MotionLevel } from '@/lib/motionLevel';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { dashes, foundations, kalki } from './logoPaths';
import { breathe, createStage, easeInOut, easeOut, lerp, span } from './stage';

/* Outlines traced from the logo artwork (pixels in the 1536px-wide original). */
type Pts = [number, number][];
const pieces: { pts: Pts; from: [number, number, number]; delay: number; depth: number }[] = [
  { pts: [[529, 388], [529, 268], [684, 180], [684, 326], [646, 343], [646, 250], [571, 293], [571, 372]], from: [-5, 3, -7], delay: 0.35, depth: 0.5 },
  { pts: [[697, 318], [697, 137], [928, 0], [928, 338], [885, 310], [885, 77], [743, 164], [743, 296]], from: [0, 8, -5], delay: 0.15, depth: 0.62 },
  { pts: [[943, 348], [943, 138], [1082, 226], [1082, 404], [1040, 412], [1040, 244], [986, 212], [986, 372]], from: [6, 4, -8], delay: 0.5, depth: 0.5 },
  { pts: [[420, 446], [580, 375], [700, 318], [816, 257], [873, 303], [960, 357], [1010, 408], [920, 372], [811, 309], [700, 367], [590, 410]], from: [-7, -3, 5], delay: 0.7, depth: 0.78 },
  { pts: [[1224, 321], [1195, 351], [1150, 381], [1101, 403], [1035, 420], [907, 430], [770, 425], [670, 422], [584, 431], [690, 435], [800, 446], [900, 458], [990, 457], [1060, 447], [1107, 431], [1154, 405], [1190, 373]], from: [8, -4, 4], delay: 0.85, depth: 0.6 },
];
const panes: [number, number][] = [[760, 342], [804, 342], [760, 381], [804, 381]];
/** Opening of the centre tower: the camera flies through this. */
const portal: Pts = [[743, 296], [743, 164], [885, 77], [885, 310], [816, 258]];

const X = (x: number) => (x - 822) / 100;
const Y = (y: number) => (228 - y) / 100;
const shape = (pts: Pts) => new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(X(x), Y(y))));

/** Turns outlines from logoPaths (outer edge, then holes) into one solid letter. */
function letter(paths: string[]) {
  const draw = <T extends THREE.Path>(path: T, d: string) => {
    for (const [, op, args] of d.matchAll(/([MLCQ])([^MLCQ]+)/g)) {
      const n = args.trim().split(' ').map((v, i) => (i % 2 ? Y(+v) : X(+v)));
      if (op === 'M') path.moveTo(n[0], n[1]);
      else if (op === 'L') path.lineTo(n[0], n[1]);
      else if (op === 'Q') path.quadraticCurveTo(n[0], n[1], n[2], n[3]);
      else path.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
    }
    return path;
  };
  const s = draw(new THREE.Shape(), paths[0]);
  s.holes.push(...paths.slice(1).map((d) => draw(new THREE.Path(), d)));
  return s;
}

/** Polished gold from top to bottom of the mark and KALKI: [height in the artwork, colour].
 *  Flat faces reflect evenly, so without this shading the metal looks like paint. */
const POLISH: [number, string][] = [
  [0, '#ffe59a'], [110, '#fbc34d'], [235, '#d68f22'], [300, '#ffdc80'], [385, '#f2b03a'], [445, '#c98222'],
  [458, '#ffe59a'], [535, '#fbc04a'], [566, '#cb8424'], [592, '#f0ae3c'], [674, '#bf7820'],
];
function polish() {
  const last = POLISH[POLISH.length - 1][0];
  const c = document.createElement('canvas');
  c.width = 2;
  c.height = 512;
  const g = c.getContext('2d')!;
  const fill = g.createLinearGradient(0, 0, 0, c.height);
  POLISH.forEach(([y, colour]) => fill.addColorStop(y / last, colour));
  g.fillStyle = fill;
  g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  // The front faces carry their x, y position as texture coordinates
  t.repeat.set(0.05, 1 / (Y(0) - Y(last)));
  t.offset.set(0.5, -Y(last) / (Y(0) - Y(last)));
  return t;
}

/** Middle of the whole logo, which it turns around; the drawing is 14.1 units wide. */
const MID = new THREE.Vector2(X(768), Y(387));
const WIDTH = 14.1;

/**
 * The company's full logo as a gold sculpture: the mark, KALKI and FOUNDATIONS. It assembles itself on load, follows the
 * pointer, and as `progress` goes 0..1 the camera flies through the centre tower
 * into a white field that becomes the next section. Below full motion the camera stays put;
 * when calm the pieces settle from close by.
 */
export async function createLogoScene(canvas: HTMLCanvasElement, progress: () => number, level: MotionLevel = 'full') {
  const calm = level === 'calm';
  const group = new THREE.Group();
  const logo = new THREE.Group();
  logo.position.set(-MID.x, -MID.y, 0);
  group.add(logo);
  const parts: { obj: THREE.Object3D; from: THREE.Vector3; delay: number }[] = [];
  let shown = 0;

  const stage = createStage(canvas, {
    fov: 35,
    still: level === 'still',
    update({ time, px, py, width, height }) {
      const goal = level === 'full' ? progress() : 0;
      shown += (goal - shown) * 0.16;
      if (Math.abs(goal - shown) < 0.0005) shown = goal;
      const p = shown;

      for (const { obj, from, delay } of parts) {
        const t = easeOut(span(time, delay, delay + 1.7));
        obj.position.copy(from).multiplyScalar((1 - t) * (calm ? 0.12 : 1));
        const turn = calm ? 0 : 1 - t;
        obj.rotation.set(turn * 1.6, turn * -2.4, turn * 0.8);
        obj.visible = t > 0;
      }
      paneMat.emissiveIntensity = span(time, 2.3, 3) * (2.1 + Math.sin(time * 1.6) * 0.25);

      const face = easeInOut(span(p, 0, 0.55)); // turn to face the camera
      const fly = easeInOut(span(p, 0.1, 1));
      group.rotation.y = lerp(-0.26 + Math.sin(time * 0.45) * 0.14 + px * 0.34, 0, face);
      group.rotation.x = lerp(0.06 + Math.sin(time * 0.6) * 0.03 + py * 0.16, 0, face);
      group.position.set(MID.x, MID.y + Math.sin(time * 0.8) * 0.09 * (1 - face), 0);

      // Start beside the headline on wide screens, above it on phones; end dead centre
      const wide = width > 1023 || (height < 500 && width > height); // or on a phone held sideways
      const across = wide ? 0.34 : 0.64; // share of the screen width the logo spans
      const start = WIDTH / across / (2 * Math.tan((35 * Math.PI) / 360) * camera.aspect);
      const z = Math.exp(lerp(Math.log(start), Math.log(0.42), fly));
      // Aim at the middle of the logo, then swing up to the centre tower early in the flight
      const aim = easeInOut(span(p, 0.05, 0.6));
      camera.position.set(lerp(MID.x, -0.08, aim), lerp(MID.y, 0.28, aim), z);
      const off = 1 - aim;
      camera.setViewOffset(width, height, wide ? -width * 0.235 * off : 0, height * (wide ? 0.11 : 0.2) * off, width, height);

      white.opacity = span(p, 0.62, 0.86);
      dust.rotation.y = time * 0.03 + px * 0.08;
      dust.position.z = p * 5;
      dustMat.opacity = 0.75 * span(time, 0.6, 2) * (1 - span(p, 0.5, 0.75));
      sweep.position.x = Math.sin(time * 0.7) * 9;
    },
  });
  const { renderer, scene, camera } = stage;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  await breathe();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 1.35;
  pmrem.dispose();
  await breathe();
  const key = new THREE.DirectionalLight('#fff1cf', 3.2);
  key.position.set(-4, 7, 8);
  const rim = new THREE.DirectionalLight('#ffe2a6', 3);
  rim.position.set(6, 2, -6);
  const sweep = new THREE.PointLight('#ffffff', 60, 0, 2); // glides across so the metal glints
  sweep.position.set(0, 2.5, 5);
  scene.add(key, rim, sweep, group);

  const gold = new THREE.MeshStandardMaterial({ map: polish(), metalness: 1, roughness: 0.2, envMapIntensity: 1.3 });
  const side = new THREE.MeshStandardMaterial({ color: '#c98529', metalness: 1, roughness: 0.22 });
  const paneMat = new THREE.MeshStandardMaterial({ color: '#f0b93a', metalness: 0.6, roughness: 0.3, emissive: '#ffc04d', emissiveIntensity: 0 });
  const extrude = (s: THREE.Shape, depth: number) =>
    new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.045, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 3 }).translate(0, 0, -depth / 2);

  for (const { pts, from, delay, depth } of pieces) {
    await breathe();
    const m = new THREE.Mesh(extrude(shape(pts), depth), [gold, side]);
    logo.add(m);
    parts.push({ obj: m, from: new THREE.Vector3(...from), delay });
  }
  panes.forEach(([x, y], i) => {
    const m = new THREE.Mesh(extrude(shape([[x, y], [x + 38, y], [x + 38, y + 34], [x, y + 34]]), 0.16), paneMat);
    logo.add(m);
    parts.push({ obj: m, from: new THREE.Vector3(i % 2 ? 2 : -2, i < 2 ? 2 : -2, 9), delay: 1.15 + i * 0.09 });
  });

  await breathe();

  // Lettering: KALKI in the mark's gold, FOUNDATIONS in cream so it reads on the dark photo
  const cream = new THREE.MeshStandardMaterial({ color: '#fff6e0', metalness: 0.35, roughness: 0.35 });
  const word = async (letters: string[][], depth: number, mats: THREE.Material[], delay: number, from: (i: number) => [number, number, number]) => {
    for (const [i, paths] of letters.entries()) {
      await breathe();
      const m = new THREE.Mesh(extrude(letter(paths), depth), mats);
      logo.add(m);
      parts.push({ obj: m, from: new THREE.Vector3(...from(i)), delay: delay + i * 0.07 });
    }
  };
  await word(kalki, 0.5, [gold, side], 0.95, (i) => [(i - 2) * 2.5, -6, 5]);
  await word(foundations, 0.2, [cream, side], 1.35, (i) => [(i - 5) * 0.8, -5, 6]);
  await word(dashes, 0.16, [side, side], 1.9, (i) => [i ? 7 : -7, 0, 0]);

  await breathe();

  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, toneMapped: false, side: THREE.DoubleSide });
  const door = new THREE.Mesh(new THREE.ShapeGeometry(shape(portal)), white);
  door.position.z = -0.1;
  logo.add(door);

  // Gold dust drifting around the mark
  const n = 160;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 4 + ((i * 7919) % 100) / 14;
    const a = i * 2.39996;
    pos.set([Math.cos(a) * r, (((i * 104729) % 200) / 100 - 1) * 5, Math.sin(a) * r * 0.6], i * 3);
  }
  const dustMat = new THREE.PointsMaterial({ color: '#ffd56b', size: 0.045, transparent: true, opacity: 0, depthWrite: false });
  const dust = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), dustMat);
  scene.add(dust);

  await stage.start();
  return stage;
}
