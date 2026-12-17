/** Open a context of this kind on a throwaway canvas, report whether it worked, then release it. */
function probe(kind: "webgl2" | "webgl"): boolean {
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext(kind) as WebGLRenderingContext | null;
    if (!ctx) return false;
    ctx.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Which WebGL versions this browser can create. three.js (the hero sphere) needs
 * WebGL2; cobe (the About globe) runs on WebGL1. Probe contexts are released at once.
 */
export function webglSupport(): { webgl1: boolean; webgl2: boolean } {
  const webgl2 = probe("webgl2");
  return { webgl2, webgl1: webgl2 || probe("webgl") };
}
