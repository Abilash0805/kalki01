let cached: boolean | undefined;

/** Whether this browser can draw 3D. Checked once; pages fall back to photos and SVG if not. */
export function supports3D(): boolean {
  if (typeof document === 'undefined') return true; // building the static HTML: leave room for the 3D
  if (cached === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      cached = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      cached = false;
    }
  }
  return cached;
}

const MAX_RESTARTS = 4;

/** Phones take a page's 3D away to save memory or while it is in the background. Calls `restart`
 *  once the page is on screen again, or `giveUp` if it keeps happening. Returns a stop function. */
export function onContextLost(canvas: HTMLCanvasElement, restarts: number, restart: () => void, giveUp: () => void): () => void {
  let timer = 0;
  const born = performance.now();
  const whenVisible = () => {
    if (document.hidden) return;
    document.removeEventListener('visibilitychange', whenVisible);
    timer = window.setTimeout(restart, 300);
  };
  const lost = () => {
    // Losing it now and then is normal; losing it again within seconds means the phone cannot cope
    if (restarts >= MAX_RESTARTS && performance.now() - born < 20_000) return giveUp();
    document.addEventListener('visibilitychange', whenVisible);
    whenVisible();
  };
  canvas.addEventListener('webglcontextlost', lost, { once: true });
  return () => {
    clearTimeout(timer);
    canvas.removeEventListener('webglcontextlost', lost);
    document.removeEventListener('visibilitychange', whenVisible);
  };
}
