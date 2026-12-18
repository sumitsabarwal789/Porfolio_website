import { describe, expect, it } from "vitest";
import { angularSpeed, makeBelt, project, ringScale, RING, seeded, type View } from "@/components/contact/asteroids";

const VIEW: View = { tilt: 0.55 };

describe("makeBelt", () => {
  it("makes as many rocks as asked, all inside the ring", () => {
    const rocks = makeBelt(800);
    expect(rocks).toHaveLength(800);
    for (const r of rocks) {
      expect(r.r).toBeGreaterThanOrEqual(RING.inner);
      expect(r.r).toBeLessThanOrEqual(RING.outer);
      expect(r.shape.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("crowds the rocks round the ring's peak", () => {
    const rocks = makeBelt(2000);
    const near = rocks.filter((r) => Math.abs(r.r - RING.peak) < 0.05).length;
    const edge = rocks.filter((r) => r.r > RING.outer - 0.05).length;
    expect(near).toBeGreaterThan(edge * 3);
  });

  it("is mostly small rocks with the odd larger stone", () => {
    const rocks = makeBelt(2000);
    const small = rocks.filter((r) => r.size < 0.15).length;
    const big = rocks.filter((r) => r.size > 0.4).length;
    expect(small).toBeGreaterThan(big * 10);
    expect(big).toBeGreaterThan(0);
  });

  it("is the same ring every time for the same seed", () => {
    expect(makeBelt(50, seeded(5))).toEqual(makeBelt(50, seeded(5)));
  });
});

describe("angularSpeed", () => {
  it("runs inner rocks faster than outer ones", () => {
    expect(angularSpeed(RING.inner)).toBeGreaterThan(angularSpeed(RING.outer));
    expect(angularSpeed(RING.inner)).toBeCloseTo((Math.PI * 2) / RING.innerPeriod);
  });
});

describe("project", () => {
  const rock = { ...makeBelt(1)[0], r: 1.2, theta: 0, h: 0, rot: 0, spin: 0 };

  it("brings the near side in front, below the centre, and sends the far side behind, above it", () => {
    const near = project({ ...rock, theta: Math.PI / 2 }, 0, VIEW);
    const far = project({ ...rock, theta: -Math.PI / 2 }, 0, VIEW);
    expect(near.z).toBeGreaterThan(0);
    expect(near.y).toBeGreaterThan(0);
    expect(far.z).toBeLessThan(0);
    expect(far.y).toBeLessThan(0);
  });

  it("moves a rock along its orbit over time", () => {
    const a = project(rock, 0, VIEW);
    const b = project(rock, 5, VIEW);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.1);
  });
});

describe("ringScale", () => {
  it("never puts a rock in front of the form on top of it", () => {
    const w = 576, h = 460;
    const { sx, sy } = ringScale(w, h, VIEW);
    for (const rock of makeBelt(1500)) {
      for (let t = 0; t < 70; t += 3.5) {
        const p = project(rock, t, VIEW);
        if (p.z <= 0) continue;
        const inside = Math.abs(p.x * sx) < w / 2 && Math.abs(p.y * sy) < h / 2;
        expect(inside).toBe(false);
      }
    }
  });

  it("grows with the form", () => {
    const small = ringScale(300, 400, VIEW);
    const big = ringScale(600, 500, VIEW);
    expect(big.sx).toBeGreaterThan(small.sx);
    expect(big.sy).toBeGreaterThan(small.sy);
  });
});
