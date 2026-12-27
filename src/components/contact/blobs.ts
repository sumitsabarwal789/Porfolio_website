/**
 * Pure maths for the contact page's blobs (after the 21st.dev "Neural Access
 * Login" by shivendra9795kumar, written from scratch): soft spheres that melt
 * into each other where they come close, shaded as if lit from the upper
 * left. Positions and radii are in units of the canvas; kept free of the DOM
 * so it can be tested.
 *
 * The shape is a smooth union of circles: each circle's signed distance,
 * blended with a smooth minimum, so two circles near each other grow a soft
 * neck between them and far apart stay separate. Each point is then lit as
 * the surface of a sphere of the blended radius, so a lone blob shades as a
 * true sphere and a neck as a rounded tube.
 */

export type Ball = {
  /** where it drifts round, 0..1 of the canvas width and height */
  ax: number;
  ay: number;
  /** radius, in units of the canvas's shorter side */
  r: number;
  /** how far (canvas units) and how fast (radians per second) it drifts */
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  phase: number;
};

/** Two pairs, as in the original: one high, one low; slow and unhurried. */
export const BALLS: Ball[] = [
  { ax: 0.42, ay: 0.3, r: 0.19, dx: 0.04, dy: 0.03, sx: 0.21, sy: 0.17, phase: 0 },
  { ax: 0.7, ay: 0.18, r: 0.13, dx: 0.05, dy: 0.04, sx: 0.17, sy: 0.23, phase: 1.7 },
  { ax: 0.5, ay: 0.74, r: 0.21, dx: 0.04, dy: 0.03, sx: 0.13, sy: 0.19, phase: 3.1 },
  { ax: 0.8, ay: 0.6, r: 0.14, dx: 0.04, dy: 0.05, sx: 0.25, sy: 0.15, phase: 4.4 },
];

/** Radius of the blob that follows the pointer, in units of the shorter side. */
export const POINTER_R = 0.09;
/** How soft the joins are: the width of the neck blend, in units of the shorter side. */
export const SMOOTH = 0.09;

/** Where a ball is at time t, in canvas units of width and height (0..1). */
export function ballAt(b: Ball, t: number): { x: number; y: number } {
  return {
    x: b.ax + Math.sin(t * b.sx + b.phase) * b.dx,
    y: b.ay + Math.cos(t * b.sy + b.phase * 1.3) * b.dy,
  };
}

/** A ball placed on the canvas: centre and radius in pixels. */
export type Placed = { x: number; y: number; r: number };

/**
 * The blended shape at a point: signed distance to its edge `d` (negative
 * inside), its gradient (gx, gy): a unit vector off a lone ball, shorter
 * where two blend, so the top of a neck faces the viewer, and the blended
 * radius `rho` of the sphere it is lit as. `k` is the blend width in pixels.
 */
export function surface(px: number, py: number, balls: Placed[], k: number) {
  let d = Infinity, gx = 0, gy = 0, rho = 0;
  for (const b of balls) {
    const ox = px - b.x, oy = py - b.y;
    const len = Math.hypot(ox, oy) || 1e-6;
    const di = len - b.r;
    const ux = ox / len, uy = oy / len;
    if (d === Infinity) {
      d = di; gx = ux; gy = uy; rho = b.r;
      continue;
    }
    // polynomial smooth minimum: h is the weight of the new circle
    const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (d - di)) / k));
    d = d * (1 - h) + di * h - k * h * (1 - h);
    gx = gx * (1 - h) + ux * h;
    gy = gy * (1 - h) + uy * h;
    rho = rho * (1 - h) + b.r * h;
  }
  // the gradient of the polynomial smooth minimum is exactly this blend, left
  // unnormalised: normalising it would crease the shading along each neck
  return { d, gx, gy, rho };
}

/** Light from the upper left and a little in front: a unit vector (x right, y down, z towards the viewer). */
export const LIGHT = (() => {
  const v = [-0.55, -0.6, 0.58];
  const l = Math.hypot(v[0], v[1], v[2]);
  return { x: v[0] / l, y: v[1] / l, z: v[2] / l };
})();

/** What polished metal reflects, by how far down its surface faces (-1 up, 1 down): sky, a dark horizon, lit ground. */
const REFLECTION: [number, number][] = [
  [-1, 0.5],
  [-0.6, 1],
  [-0.15, 0.66],
  [0.04, 0.1],
  [0.3, 0.28],
  [0.68, 0.82],
  [1, 0.35],
];

/** Brightness (0..1) of the chrome reflection at `u`, eased between the stops. */
export function reflect(u: number): number {
  const v = Math.min(1, Math.max(-1, u));
  for (let i = 1; i < REFLECTION.length; i++) {
    const [b, bl] = REFLECTION[i];
    if (v > b) continue;
    const [a, al] = REFLECTION[i - 1];
    const t = (v - a) / (b - a);
    return al + (bl - al) * t * t * (3 - 2 * t);
  }
  return REFLECTION[REFLECTION.length - 1][1];
}

/**
 * How a point is drawn: how opaque (a soft edge `edge` pixels wide), how
 * bright (0..1: matte light, a soft highlight, deep shadow) and how much rim
 * light it catches on its shadowed edge (0..1). `chrome` is its brightness as
 * polished metal: the reflection, tilted and bowed round the sphere, with the same highlight.
 */
export function shade(s: { d: number; gx: number; gy: number; rho: number }, edge = 1.2) {
  const alpha = Math.min(1, Math.max(0, 0.5 - s.d / edge));
  if (alpha === 0) return { alpha, lum: 0, rim: 0, chrome: 0 };
  // lit as a sphere of radius rho, whose surface this point sits on
  const inward = Math.min(s.rho, Math.max(0, -s.d));
  const dist = s.rho - inward; // how far from the sphere's centre, in the plane
  const nx = (s.gx * dist) / s.rho, ny = (s.gy * dist) / s.rho;
  const n = { x: nx, y: ny, z: Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)) };
  const diffuse = Math.max(0, n.x * LIGHT.x + n.y * LIGHT.y + n.z * LIGHT.z);
  // a soft highlight where the surface faces halfway between the light and the eye
  const hx = LIGHT.x, hy = LIGHT.y, hz = LIGHT.z + 1;
  const hl = Math.hypot(hx, hy, hz);
  const spec = Math.pow(Math.max(0, (n.x * hx + n.y * hy + n.z * hz) / hl), 24);
  const lum = Math.min(1, 0.05 + diffuse * 0.75 + spec * 0.35);
  const rim = Math.pow(1 - n.z, 3) * Math.max(0, -(n.x * LIGHT.x + n.y * LIGHT.y) / Math.hypot(LIGHT.x, LIGHT.y));
  const chrome = Math.min(1, reflect(n.y + n.x * 0.28 + 0.12 - (1 - n.z) * 0.45) * 0.9 + spec * 0.4);
  return { alpha, lum, rim, chrome };
}
