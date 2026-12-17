import { vi } from "vitest";

/**
 * Make window.matchMedia answer `true` for the given queries and `false` for the rest.
 * Returns a function that fires a change event for one query with a new value.
 */
export function mockMatchMedia(matching: string[] = []) {
  const listeners = new Map<string, Set<(e: { matches: boolean }) => void>>();
  const state = new Map<string, boolean>();
  const mql = (query: string) => {
    if (!state.has(query)) state.set(query, matching.includes(query));
    if (!listeners.has(query)) listeners.set(query, new Set());
    const set = listeners.get(query)!;
    return {
      get matches() {
        return state.get(query)!;
      },
      media: query,
      onchange: null,
      addEventListener: (_: string, cb: (e: { matches: boolean }) => void) => set.add(cb),
      removeEventListener: (_: string, cb: (e: { matches: boolean }) => void) => set.delete(cb),
      addListener: (cb: (e: { matches: boolean }) => void) => set.add(cb),
      removeListener: (cb: (e: { matches: boolean }) => void) => set.delete(cb),
      dispatchEvent: () => true,
    };
  };
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn(mql),
  });
  return (query: string, matches: boolean) => {
    state.set(query, matches);
    listeners.get(query)?.forEach((cb) => cb({ matches }));
  };
}

/**
 * Emulate a device's WebGL support: true / "webgl2" = WebGL2 and 1, "webgl1" = WebGL1 only,
 * false = none. Contexts offer WEBGL_lose_context; the returned spy records each release.
 */
export function mockWebGL(level: boolean | "webgl1" | "webgl2") {
  const has2 = level === true || level === "webgl2";
  const has1 = has2 || level === "webgl1";
  const loseContext = vi.fn();
  const ctx = {
    getExtension: (name: string) => (name === "WEBGL_lose_context" ? { loseContext } : null),
  } as unknown as RenderingContext;
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(((type: string) =>
    (type === "webgl2" && has2) || ((type === "webgl" || type === "experimental-webgl") && has1)
      ? ctx
      : null) as typeof HTMLCanvasElement.prototype.getContext);
  return { loseContext };
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const SMALL_SCREEN = "(max-width: 767px)";
