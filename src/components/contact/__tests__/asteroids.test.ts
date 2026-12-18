import { describe, expect, it } from "vitest";
import { angularSpeed, BELT, isHidden, makeBelt, project, seeded, type View } from "@/components/contact/asteroids";

const VIEW: View = { tilt: 0.3, roll: 0 };

describe("makeBelt", () => {
  it("makes as many rocks as asked, all inside the belt", () => {
    const rocks = makeBelt(800);
    expect(rocks).toHaveLength(800);
    for (const r of rocks) {
      expect(r.r).toBeGreaterThanOrEqual(BELT.inner);
      expect(r.r).toBeLessThanOrEqual(BELT.outer);
      expect(r.shape.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("crowds the rocks round the belt's peak", () => {
    const rocks = makeBelt(2000);
    const near = rocks.filter((r) => Math.abs(r.r - BELT.peak) < 0.3).length;
    const edge = rocks.filter((r) => r.r > BELT.outer - 0.3).length;
    expect(near).toBeGreaterThan(edge * 3);
  });

  it("has many small rocks and few boulders", () => {
    const rocks = makeBelt(2000);
    const small = rocks.filter((r) => r.size < 0.01).length;
    const big = rocks.filter((r) => r.size > 0.03).length;
    expect(small).toBeGreaterThan(big * 10);
  });

  it("is the same belt every time for the same seed", () => {
    expect(makeBelt(50, seeded(5))).toEqual(makeBelt(50, seeded(5)));
  });
});

describe("angularSpeed", () => {
  it("runs inner rocks faster than outer ones", () => {
    expect(angularSpeed(BELT.inner)).toBeGreaterThan(angularSpeed(BELT.outer));
    expect(angularSpeed(BELT.inner)).toBeCloseTo((Math.PI * 2) / BELT.innerPeriod);
  });
});

describe("project", () => {
  const rock = { ...makeBelt(1)[0], r: 2, theta: 0, h: 0, rot: 0, spin: 0 };

  it("keeps a rock at its orbit's distance seen face-on", () => {
    const p = project(rock, 7, { tilt: Math.PI / 2, roll: 0 });
    expect(Math.hypot(p.x, p.y)).toBeCloseTo(2);
  });

  it("brings the near side of the ring in front of the planet and sends the far side behind", () => {
    const near = project({ ...rock, theta: Math.PI / 2 }, 0, VIEW);
    const far = project({ ...rock, theta: -Math.PI / 2 }, 0, VIEW);
    expect(near.z).toBeGreaterThan(0);
    expect(far.z).toBeLessThan(0);
  });

  it("moves a rock along its orbit over time", () => {
    const a = project(rock, 0, VIEW);
    const b = project(rock, 5, VIEW);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.1);
  });

  it("turns the scene on screen by the roll", () => {
    const flat = project(rock, 0, VIEW);
    const rolled = project(rock, 0, { ...VIEW, roll: Math.PI / 2 });
    expect(rolled.x).toBeCloseTo(-flat.y);
    expect(rolled.y).toBeCloseTo(flat.x);
  });
});

describe("isHidden", () => {
  it("hides rocks behind the planet's disc only", () => {
    expect(isHidden({ x: 0.2, y: 0.1, z: -1, rot: 0 })).toBe(true);
    expect(isHidden({ x: 0.2, y: 0.1, z: 1, rot: 0 })).toBe(false);
    expect(isHidden({ x: 1.5, y: 0, z: -1, rot: 0 })).toBe(false);
  });
});
