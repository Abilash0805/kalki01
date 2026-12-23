import * as THREE from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';

/* Photographed materials, plants and sky from Poly Haven (CC0), shrunk for the web. */
const DIR = '/images/home3d/';
const colour = ['grass', 'dirt', 'asphalt', 'plaster', 'concrete', 'paver', 'brick', 'wood', 'bark', 'palm-bark', 'leaves', 'flowers', 'tufts'] as const;
const relief = ['grass-n', 'dirt-n', 'asphalt-n'] as const;
export type PlotTextures = Record<(typeof colour)[number] | (typeof relief)[number], THREE.Texture>;
export interface PlotAssets {
  tex: PlotTextures;
  sky: THREE.DataTexture;
}

/** Stands in for a picture that would not download: no leaves, no relief, or plain grey. */
function plain(name: string) {
  const px = name.endsWith('-n') ? [128, 128, 255, 255] : /leaves|flowers|tufts/.test(name) ? [0, 0, 0, 0] : [150, 140, 125, 255];
  const t = new THREE.DataTexture(new Uint8Array(px), 1, 1);
  t.needsUpdate = true;
  return t;
}

export async function loadPlotAssets(): Promise<PlotAssets> {
  const loader = new THREE.TextureLoader();
  const light = () => new HDRLoader().loadAsync(`${DIR}sky.hdr`);
  const [sky, ...textures] = await Promise.all([
    light().catch(light),
    ...[...colour, ...relief].map(async (name) => {
      const load = () => loader.loadAsync(`${DIR}${name}.webp`);
      const t: THREE.Texture = await load().catch(load).catch(() => plain(name));
      await (t.image as HTMLImageElement).decode?.().catch(() => {}); // unpacked off the main thread
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 8;
      if ((colour as readonly string[]).includes(name)) t.colorSpace = THREE.SRGBColorSpace;
      return [name, t] as const;
    }),
  ]);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  return { sky, tex: Object.fromEntries(textures) as PlotTextures };
}

const canvasTexture = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  paint(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** A lit room behind a window: curtains either side, a lamp's glow in the middle. */
export const roomTexture = () =>
  canvasTexture(128, 128, (g) => {
    const wall = g.createRadialGradient(70, 46, 6, 64, 64, 92);
    wall.addColorStop(0, '#fff0c8');
    wall.addColorStop(0.45, '#f7bd6c');
    wall.addColorStop(1, '#8e5524');
    g.fillStyle = wall;
    g.fillRect(0, 0, 128, 128);
    g.fillStyle = 'rgba(70,38,16,.55)';
    g.fillRect(0, 104, 128, 24);
    g.fillRect(38, 84, 46, 22);
    for (const side of [0, 1]) for (let i = 0; i < 7; i++) {
      g.fillStyle = i % 2 ? '#d9a25c' : '#b57c3d';
      g.fillRect(side ? 128 - (i + 1) * 4.6 : i * 4.6, 0, 4.6, 128);
    }
  });

/** The hallway seen once the front door opens. */
export const hallTexture = () =>
  canvasTexture(128, 232, (g) => {
    const poly = (fill: string | CanvasGradient, ...p: number[]) => {
      g.fillStyle = fill;
      g.beginPath();
      for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]);
      g.fill();
    };
    const glow = g.createRadialGradient(66, 70, 4, 64, 90, 120);
    glow.addColorStop(0, '#fff6da');
    glow.addColorStop(0.5, '#fbd08a');
    glow.addColorStop(1, '#d9964a');
    g.fillStyle = glow;
    g.fillRect(0, 0, 128, 232);
    poly('#fbe3b4', 0, 0, 128, 0, 98, 40, 30, 40);
    poly('rgba(160,96,42,.35)', 0, 0, 30, 40, 30, 168, 0, 232);
    poly('rgba(160,96,42,.2)', 128, 0, 98, 40, 98, 168, 128, 232);
    poly('#a0683a', 0, 232, 128, 232, 98, 168, 30, 168);
    poly('#c08a55', 30, 232, 98, 232, 78, 168, 50, 168);
    poly('#7d4e2a', 48, 78, 80, 78, 80, 116, 48, 116);
    poly('#e9d3a6', 51, 81, 77, 81, 77, 113, 51, 113);
    poly('#6d4425', 40, 140, 88, 140, 88, 168, 40, 168);
    poly('#4d7a3a', 58, 140, 52, 122, 62, 130, 66, 118, 70, 131, 78, 124, 70, 140);
  });

/** Soft dark patch laid under things that stand on the ground. */
export function shadeTexture(round: boolean) {
  const n = 64;
  const data = new Uint8Array(n * n * 4);
  const edge = (v: number) => {
    const t = Math.min(1, Math.max(0, (1 - Math.abs(v)) / (round ? 1 : 0.42)));
    return t * t * (3 - 2 * t);
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const u = ((x + 0.5) / n) * 2 - 1;
    const v = ((y + 0.5) / n) * 2 - 1;
    data[(y * n + x) * 4 + 3] = 255 * (round ? edge(Math.min(1, Math.hypot(u, v))) : edge(u) * edge(v));
  }
  const t = new THREE.DataTexture(data, n, n);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
