/**
 * Pure maths for the contact page's planet and asteroid belt (after the
 * 21st.dev "Asteroid Belt Planet" by kedhareswer, written from scratch): rocks
 * on near-circular orbits in a ring round the planet, seen at a tilt. Lengths
 * are in planet radii, so the scene scales with the canvas. Kept free of the
 * DOM so it can be tested.
 */

export type Rock = {
  /** orbit radius, in planet radii */
  r: number;
  /** angle on the orbit at t = 0, radians */
  theta: number;
  /** height above the ring's plane, in planet radii: the belt has some thickness */
  h: number;
  /** size in planet radii */
  size: number;
  /** 0..1: how pale the rock is */
  tone: number;
  /** its outline: radius factors round the rock, for an irregular shape */
  shape: number[];
  /** starting rotation and spin, radians and radians per second */
  rot: number;
  spin: number;
};

/** Where a rock is on screen: canvas offset from the planet's centre in planet radii, and its depth. */
export type Projected = { x: number; y: number; z: number; rot: number };

/** How the belt is seen. */
export type View = {
  /** tilt of the ring towards the viewer, radians: 0 is edge-on, π/2 is face-on */
  tilt: number;
  /** turn of the whole scene on screen, radians (a diagonal ring, like a planet seen from afar) */
  roll: number;
};

export const BELT = {
  inner: 1.38,
  outer: 2.6,
  /** most rocks crowd round this radius */
  peak: 1.8,
  thickness: 0.05,
  /** seconds for one orbit at the inner edge */
  innerPeriod: 90,
} as const;

/** A small seeded random generator, so the belt is the same on every visit and in tests. */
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

/** Makes the belt: `n` rocks, most of them dust and pebbles, a few boulders. */
export function makeBelt(n: number, rand: () => number = seeded()): Rock[] {
  const rocks: Rock[] = [];
  const spread = (BELT.outer - BELT.inner) / 4;
  while (rocks.length < n) {
    const r = BELT.peak + gaussian(rand) * spread;
    if (r < BELT.inner || r > BELT.outer) continue;
    // mostly dust and pebbles, skewed small; about one rock in fifty is a boulder
    const size = 0.004 + Math.pow(rand(), 4) * 0.012 + (rand() < 0.02 ? 0.02 + rand() * 0.03 : 0);
    const corners = 6 + Math.floor(rand() * 3);
    rocks.push({
      r,
      theta: rand() * Math.PI * 2,
      h: gaussian(rand) * BELT.thickness * 0.5,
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
  return ((Math.PI * 2) / BELT.innerPeriod) * Math.pow(BELT.inner / r, 1.5);
}

/** Where a rock is at time t, seen through the view. z > 0 is in front of the planet's centre. */
export function project(rock: Rock, t: number, view: View): Projected {
  const a = rock.theta + angularSpeed(rock.r) * t;
  // the ring in its own plane: x across, z towards the viewer at a = π/2, h up
  const x0 = rock.r * Math.cos(a);
  const z0 = rock.r * Math.sin(a);
  const y0 = -rock.h;
  // tilt about the x axis: the near side of the ring drops on screen, the far side rises
  const ct = Math.cos(view.tilt);
  const st = Math.sin(view.tilt);
  const y1 = y0 * ct + z0 * st;
  const z1 = -y0 * st + z0 * ct;
  // roll on screen
  const cr = Math.cos(view.roll);
  const sr = Math.sin(view.roll);
  return {
    x: x0 * cr - y1 * sr,
    y: x0 * sr + y1 * cr,
    z: z1,
    rot: rock.rot + rock.spin * t,
  };
}

/** Whether a projected rock is hidden behind the planet (a unit disc at the centre). */
export function isHidden(p: Projected): boolean {
  return p.z < 0 && p.x * p.x + p.y * p.y < 1;
}
