/**
 * Pure maths for the contact page's asteroid ring (after the 21st.dev
 * "Asteroid Belt Planet" by kedhareswer, written from scratch): small rocks on
 * near-circular orbits in a ring round the message form, seen at a tilt, so
 * the far side passes behind the form and the near side in front of the page
 * below it. Orbit radii are in units of the ring's inner edge; `ringScale`
 * stretches them to fit round the form. Kept free of the DOM so it can be tested.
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

/** Where a rock is: offset from the ring's centre in ring units (before `ringScale`), and its depth. */
export type Projected = { x: number; y: number; z: number; rot: number };

/** How the ring is seen: its tilt towards the viewer, radians (0 edge-on, π/2 face-on). */
export type View = { tilt: number };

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

/** Where a rock is at time t. z > 0 is the near side, in front of the form; y grows downward. */
export function project(rock: Rock, t: number, view: View): Projected {
  const a = rock.theta + angularSpeed(rock.r) * t;
  // the ring in its own plane: x across, z towards the viewer at a = π/2, h up
  const x = rock.r * Math.cos(a);
  const z0 = rock.r * Math.sin(a);
  const y0 = -rock.h;
  // tilt about the x axis: the near side drops on screen, the far side rises
  const ct = Math.cos(view.tilt);
  const st = Math.sin(view.tilt);
  return {
    x,
    y: y0 * ct + z0 * st,
    z: -y0 * st + z0 * ct,
    rot: rock.rot + rock.spin * t,
  };
}

/**
 * Pixels per ring unit, across and down, so the ring's inner edge is a wide,
 * flat ellipse round the form (a w × h box at the centre): `stretch` times
 * the form's half-width across, and just tall enough to clear the form's
 * corners, plus `margin`. So the ring sweeps out past the form's sides but
 * hugs its top and bottom, and rocks in front of the form never cover it.
 */
export function ringScale(w: number, h: number, view: View, stretch = 2.2, margin = 14): { sx: number; sy: number } {
  const a = (w / 2) * stretch;
  // through the corner (w/2, h/2): (w/2)²/a² + (h/2)²/b² = 1
  const b = h / 2 / Math.sqrt(1 - 1 / (stretch * stretch)) + margin;
  return { sx: (a + margin) / RING.inner, sy: b / (RING.inner * Math.sin(view.tilt)) };
}
