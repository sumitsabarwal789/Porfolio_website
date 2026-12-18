/**
 * Pure maths for the contact page's asteroid ring (after the 21st.dev
 * "Asteroid Belt Planet" by kedhareswer, written from scratch): small rocks on
 * near-circular orbits in a ring seen nearly edge-on and turned on screen, so
 * it runs diagonally across the message form, from beyond its top-right corner
 * to beyond its bottom-left, and never near the other two corners. Orbit radii
 * are in units of the ring's inner edge; `diagonalRing` fits them to the form.
 * Kept free of the DOM so it can be tested.
 */

export type Rock = {
  /** orbit radius, in units of the ring's inner edge */
  r: number;
  /** angle on the orbit at t = 0, radians */
  theta: number;
  /** height above the ring's plane, in the same units: the ring has some thickness */
  h: number;
  /** size, 0..1 of the largest rock */
  size: number;
  /** 0..1: how pale the rock is */
  tone: number;
  /** its outline: radius factors round the rock, for an irregular shape */
  shape: number[];
  /** starting rotation and spin, radians and radians per second */
  rot: number;
  spin: number;
};

/** Where a rock is: offset from the ring's centre in ring units, y down, and its depth (z > 0 is the near side). */
export type Projected = { x: number; y: number; z: number; rot: number };

/**
 * How the ring is seen: its tilt towards the viewer (0 edge-on, π/2 face-on)
 * and its turn on screen, both radians.
 */
export type View = { tilt: number; roll: number };

export const RING = {
  inner: 1,
  outer: 1.22,
  /** most rocks crowd round this radius */
  peak: 1.08,
  thickness: 0.02,
  /** seconds for one orbit at the inner edge */
  innerPeriod: 70,
} as const;

/** A small seeded random generator, so the ring is the same on every visit and in tests. */
export function seeded(seed = 23): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A normal-ish random number (mean 0, sd about 1), from the sum of uniforms. */
function gaussian(rand: () => number): number {
  return (rand() + rand() + rand() + rand() - 2) * 1.7;
}

/** Makes the ring: `n` small rocks, mostly dust and pebbles, the odd larger stone. */
export function makeBelt(n: number, rand: () => number = seeded()): Rock[] {
  const rocks: Rock[] = [];
  const spread = (RING.outer - RING.inner) / 4;
  while (rocks.length < n) {
    const r = RING.peak + gaussian(rand) * spread;
    if (r < RING.inner || r > RING.outer) continue;
    // mostly small, skewed small; about one rock in fifty is a larger stone
    const size = Math.pow(rand(), 4) * 0.3 + (rand() < 0.02 ? 0.4 + rand() * 0.6 : 0);
    const corners = 6 + Math.floor(rand() * 3);
    rocks.push({
      r,
      theta: rand() * Math.PI * 2,
      h: gaussian(rand) * RING.thickness * 0.5,
      size,
      tone: rand(),
      shape: Array.from({ length: corners }, () => 0.65 + rand() * 0.45),
      rot: rand() * Math.PI * 2,
      spin: (rand() - 0.5) * 1.2,
    });
  }
  return rocks;
}

/** Angular speed on an orbit of radius r (Kepler: inner rocks run faster), radians per second. */
export function angularSpeed(r: number): number {
  return ((Math.PI * 2) / RING.innerPeriod) * Math.pow(RING.inner / r, 1.5);
}

/** Where a rock is at time t, seen through the view. */
export function project(rock: Rock, t: number, view: View): Projected {
  const a = rock.theta + angularSpeed(rock.r) * t;
  // the ring in its own plane: x across, z towards the viewer at a = π/2, h up
  const x0 = rock.r * Math.cos(a);
  const z0 = rock.r * Math.sin(a);
  const y0 = -rock.h;
  // tilt about the x axis: the near side drops on screen, the far side rises
  const ct = Math.cos(view.tilt);
  const st = Math.sin(view.tilt);
  const y1 = y0 * ct + z0 * st;
  // turn on screen
  const cr = Math.cos(view.roll);
  const sr = Math.sin(view.roll);
  return {
    x: x0 * cr - y1 * sr,
    y: x0 * sr + y1 * cr,
    z: -y0 * st + z0 * ct,
    rot: rock.rot + rock.spin * t,
  };
}

/** Tilt of the diagonal ring: nearly edge-on, so it reads as a narrow loop. */
export const DIAGONAL_TILT = 0.26;
/** How far past the form's corners the ring's inner edge reaches, as a multiple of the form's half-diagonal. */
export const REACH = 1.12;

/**
 * Fits the ring to a w × h form at the centre: turned to lie along the
 * diagonal from the form's bottom-left corner to its top-right (y is down),
 * and scaled, in pixels per ring unit, so its inner edge reaches past those corners.
 */
export function diagonalRing(w: number, h: number, tilt = DIAGONAL_TILT): { view: View; scale: number } {
  const halfDiagonal = Math.hypot(w, h) / 2;
  return { view: { tilt, roll: -Math.atan2(h, w) }, scale: (halfDiagonal * REACH) / RING.inner };
}
