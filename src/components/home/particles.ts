/**
 * Pure maths for the contact call-to-action's particle figure: a portrait
 * turned into dots. Kept free of the DOM so it can be tested.
 */

/** One dot of the figure, in canvas pixels. */
export type Particle = {
  /** where it belongs */
  hx: number;
  hy: number;
  /** where it is now, and how fast it is moving */
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0..1: how bright the portrait is here (skin and logos glow, clothes stay dim) */
  shade: number;
  /** on the silhouette's outline: drawn brighter, so the shape reads */
  edge: boolean;
  /** 0..1: its own offset in the idle drift, so dots don't move in step */
  phase: number;
};

export type PixelSource = { data: Uint8ClampedArray; width: number; height: number };

/** Alpha above which a pixel counts as part of the figure. */
export const SOLID = 140;

/** A small seeded random generator, so a figure is the same on every visit and in tests. */
export function seeded(seed = 7): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Turns a portrait (drawn at the size it will show) into dots: one per grid
 * cell of `step` pixels that falls inside the figure, nudged off the grid so it
 * doesn't look mechanical. Dots start where they belong; the caller scatters
 * them for an entrance.
 */
export function sampleFigure(src: PixelSource, step: number, rand: () => number = seeded()): Particle[] {
  const { data, width, height } = src;
  const alpha = (x: number, y: number) =>
    x < 0 || y < 0 || x >= width || y >= height ? 0 : data[(Math.floor(y) * width + Math.floor(x)) * 4 + 3];
  const out: Particle[] = [];
  const probe = Math.max(2, step * 1.5);

  for (let gy = step / 2; gy < height; gy += step) {
    for (let gx = step / 2; gx < width; gx += step) {
      const x = Math.min(width - 1, Math.max(0, gx + (rand() - 0.5) * step * 0.9));
      const y = Math.min(height - 1, Math.max(0, gy + (rand() - 0.5) * step * 0.9));
      if (alpha(x, y) < SOLID) continue;
      const i = (Math.floor(y) * width + Math.floor(x)) * 4;
      const luma = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      const edge =
        alpha(x - probe, y) < SOLID ||
        alpha(x + probe, y) < SOLID ||
        alpha(x, y - probe) < SOLID ||
        alpha(x, y + probe) < SOLID;
      out.push({ hx: x, hy: y, x, y, vx: 0, vy: 0, shade: luma, edge, phase: rand() });
    }
  }
  return out;
}

/** How bright a dot is drawn, 0..1: dark clothes stay visible, bright parts glow, the outline is lit. */
export function brightness(p: Pick<Particle, "shade" | "edge">, boost = 0): number {
  const base = 0.22 + 0.78 * Math.pow(p.shade, 1.1);
  return Math.min(1, (p.edge ? Math.max(base, 0.85) : base) + boost);
}

export type FigureState = "idle" | "listening";

export type StepInput = {
  /** seconds since start */
  t: number;
  state: FigureState;
  /** pointer in canvas pixels, or null when it is away */
  pointer: { x: number; y: number } | null;
  /** canvas size, for the listening scan line */
  height: number;
  /** pull back home per frame; lower while the dots first gather, so the entrance is seen */
  spring?: number;
};

/** Idle drift in pixels; listening, the figure holds stiller. */
const DRIFT = { idle: 1.8, listening: 0.6 };
export const SPRING = 0.07;
const DAMPING = 0.82;
const REPEL_RADIUS = 64;
const REPEL_FORCE = 2.6;

/** Moves every dot one frame: drift round its home, spring back, and make room for the pointer. */
export function stepParticles(ps: Particle[], { t, state, pointer, spring = SPRING }: StepInput): void {
  const amp = DRIFT[state];
  for (const p of ps) {
    const a = (t * 0.7 + p.phase * 6.283) % 6.283;
    const tx = p.hx + Math.sin(a) * amp;
    const ty = p.hy + Math.cos(a * 1.3) * amp;
    p.vx += (tx - p.x) * spring;
    p.vy += (ty - p.y) * spring;
    if (pointer) {
      const dx = p.x - pointer.x;
      const dy = p.y - pointer.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 0.01) {
        const d = Math.sqrt(d2);
        const f = (1 - d / REPEL_RADIUS) * REPEL_FORCE;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    }
    p.vx *= DAMPING;
    p.vy *= DAMPING;
    p.x += p.vx;
    p.y += p.vy;
  }
}

/**
 * While listening, a band of light sweeps up the figure every 2.4 s; returns
 * how much a dot at height `y` is lit by it, 0..1.
 */
export function scanBoost(y: number, t: number, height: number, state: FigureState): number {
  if (state !== "listening" || height <= 0) return 0;
  const sweep = height * 1.2 * (1 - ((t / 2.4) % 1)) - height * 0.1;
  const d = Math.abs(y - sweep);
  return d > 40 ? 0 : (1 - d / 40) * 0.6;
}
