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
