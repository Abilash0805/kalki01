import * as THREE from 'three';

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** 0..1 as v goes from a to b. */
export const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let rested = 0;
/** Lets the page draw and scroll between two pieces of work, if it has not been able to for a few milliseconds. */
export async function breathe() {
  if (performance.now() - rested < 5) return;
  await new Promise<void>((r) => setTimeout(r));
  rested = performance.now();
}

/** Has the graphics chip's programs built off the main thread where the browser can: otherwise the first picture
 *  freezes the page until they are done. */
export async function buildShaders(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, longest: number) {
  if (!renderer.extensions.has('KHR_parallel_shader_compile')) return;
  const build = async () => {
    await renderer.compileAsync(scene, camera);
    if (!renderer.localClippingEnabled) return;
    // three.js leaves out materials with a cut of their own here, and would stop to build those when first drawn
    renderer.clippingPlanes = [new THREE.Plane()];
    const cut = renderer.compileAsync(scene, camera);
    renderer.clippingPlanes = [];
    await cut;
  };
  await Promise.race([build(), new Promise((r) => setTimeout(r, longest))]);
}

export interface Frame {
  time: number; // seconds since the scene started, only counting time on screen
  px: number; // eased pointer position, -1..1
  py: number;
  width: number;
  height: number;
}

/** Frees a renderer and hands its WebGL context back at once. Safari allows few, and drops
 *  live ones when pages that were left behind still hold theirs. The canvas cannot be reused. */
export function release(renderer: THREE.WebGLRenderer) {
  renderer.dispose();
  renderer.forceContextLoss();
}

/** Picks how sharp a 3D picture is drawn: limited on big screens, and lowered while a device cannot keep up. */
export function sharpness(renderer: THREE.WebGLRenderer, most: number) {
  let drop = 1;
  let slow = 0;
  let seen = 0;
  return {
    size(w: number, h: number) {
      const ratio = Math.min(window.devicePixelRatio, most, Math.sqrt(3.4e6 / (w * h)));
      renderer.setPixelRatio(Math.max(Math.min(1, window.devicePixelRatio), ratio * drop));
      renderer.setSize(w, h, false);
    },
    /** Call every frame. True when the picture just became smaller and has to be drawn again. */
    watch(now: number) {
      const gap = now - seen;
      seen = now;
      slow = Math.max(0, slow + (gap > 40 && gap < 250 ? 1 : -0.5));
      if (slow < 20 || renderer.getPixelRatio() <= 1) return false;
      slow = 0;
      drop *= 0.8;
      return true;
    },
  };
}

/** Shared renderer, sizing, pointer easing and an animation loop that stops off screen. */
export function createStage(canvas: HTMLCanvasElement, opts: { fov: number; still?: boolean; update: (f: Frame) => void }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // asking makes the page wait for each shader
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(opts.fov, 1, 0.05, 200);
  const f: Frame = { time: 0, px: 0, py: 0, width: 1, height: 1 };
  const sharp = sharpness(renderer, 1.75);
  let tx = 0;
  let ty = 0;
  let raf = 0;
  let last = 0;
  let visible = false;

  const draw = () => {
    opts.update(f);
    renderer.render(scene, camera);
  };
  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    f.time += dt;
    if (sharp.watch(now)) sharp.size(f.width, f.height);
    const k = 1 - Math.exp(-dt * 5);
    f.px += (tx - f.px) * k;
    f.py += (ty - f.py) * k;
    draw();
    raf = requestAnimationFrame(tick);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden) return;
    if (opts.still) {
      f.time = 60;
      draw();
      return;
    }
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  let ready = false;
  const resize = () => {
    f.width = canvas.clientWidth;
    f.height = canvas.clientHeight;
    if (!f.width || !f.height) return;
    sharp.size(f.width, f.height);
    camera.aspect = f.width / f.height;
    camera.updateProjectionMatrix();
    if (opts.still) f.time = 60;
    if (ready) draw();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    tx = (e.clientX / window.innerWidth) * 2 - 1;
    ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    run();
  });
  const size = new ResizeObserver(resize);

  return {
    renderer,
    scene,
    camera,
    /** Call once the scene is built. Resolves when the first picture is on the canvas. */
    async start() {
      resize();
      opts.update(f);
      await buildShaders(renderer, scene, camera, 6000);
      ready = true;
      draw();
      seen.observe(canvas);
      size.observe(canvas);
      window.addEventListener('pointermove', onMove, { passive: true });
      document.addEventListener('visibilitychange', run);
    },
    dispose() {
      cancelAnimationFrame(raf);
      seen.disconnect();
      size.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', run);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        for (const x of ([] as THREE.Material[]).concat(m.material ?? [])) x.dispose();
      });
      scene.environment?.dispose();
      release(renderer);
    },
  };
}
