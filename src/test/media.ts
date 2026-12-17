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

/** Make WebGL available (or not) to code that probes it with canvas.getContext. */
export function mockWebGL(isAvailable: boolean) {
  return vi
    .spyOn(HTMLCanvasElement.prototype, "getContext")
    .mockImplementation(((type: string) =>
      isAvailable && (type === "webgl2" || type === "webgl")
        ? ({} as RenderingContext)
        : null) as typeof HTMLCanvasElement.prototype.getContext);
}

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
export const SMALL_SCREEN = "(max-width: 767px)";
