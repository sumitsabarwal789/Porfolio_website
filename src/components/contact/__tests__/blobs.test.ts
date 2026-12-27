import { describe, expect, it } from "vitest";
import { ballAt, BALLS, reflect, shade, surface, type Placed } from "@/components/contact/blobs";

describe("surface", () => {
  const one: Placed[] = [{ x: 0, y: 0, r: 10 }];

  it("is inside a ball, on its edge, and outside it", () => {
    expect(surface(3, 4, one, 4).d).toBeLessThan(0);
    expect(surface(10, 0, one, 4).d).toBeCloseTo(0);
    expect(surface(20, 0, one, 4).d).toBeGreaterThan(0);
  });

  it("joins two balls with a neck when close, and keeps them apart when far", () => {
    const near: Placed[] = [{ x: -10.5, y: 0, r: 10 }, { x: 10.5, y: 0, r: 10 }];
    const far: Placed[] = [{ x: -30, y: 0, r: 10 }, { x: 30, y: 0, r: 10 }];
    expect(surface(0, 0, near, 4).d).toBeLessThan(0);
    expect(surface(0, 0, far, 4).d).toBeGreaterThan(0);
  });

  it("points outward from the ball", () => {
    const s = surface(5, 0, one, 4);
    expect(s.gx).toBeCloseTo(1);
    expect(s.gy).toBeCloseTo(0);
  });
});

describe("shade", () => {
  const ball: Placed[] = [{ x: 0, y: 0, r: 50 }];
  const at = (x: number, y: number) => shade(surface(x, y, ball, 8));

  it("draws nothing outside and solid inside", () => {
    expect(at(80, 0).alpha).toBe(0);
    expect(at(0, 10).alpha).toBe(1);
  });

  it("lights the upper-left side and shadows the lower-right", () => {
    expect(at(-30, -30).lum).toBeGreaterThan(at(30, 30).lum + 0.3);
  });

  it("shades smoothly, with no dark pit at the centre", () => {
    expect(at(0.01, 0.01).lum).toBeGreaterThan(0.4);
    expect(Math.abs(at(1, 0).lum - at(0, 1).lum)).toBeLessThan(0.05);
  });

  it("catches rim light on the shadowed edge, not the lit one", () => {
    expect(at(36, 34).rim).toBeGreaterThan(0.2);
    expect(at(-36, -34).rim).toBe(0);
  });
});

describe("ballAt", () => {
  it("drifts each ball round its anchor, within its range", () => {
    for (const b of BALLS) {
      for (let t = 0; t < 60; t += 1.5) {
        const p = ballAt(b, t);
        expect(Math.abs(p.x - b.ax)).toBeLessThanOrEqual(b.dx + 1e-9);
        expect(Math.abs(p.y - b.ay)).toBeLessThanOrEqual(b.dy + 1e-9);
      }
    }
    const a = ballAt(BALLS[0], 0), b = ballAt(BALLS[0], 4);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.005);
  });
});

describe("chrome reflection", () => {
  it("has a bright sky and ground with a dark horizon between them", () => {
    expect(reflect(-0.6)).toBeGreaterThan(0.9);
    expect(reflect(0.04)).toBeLessThan(0.2);
    expect(reflect(0.68)).toBeGreaterThan(0.7);
  });

  it("stays between 0 and 1, even past the ends", () => {
    for (let u = -1.5; u <= 1.5; u += 0.05) {
      expect(reflect(u)).toBeGreaterThanOrEqual(0);
      expect(reflect(u)).toBeLessThanOrEqual(1);
    }
  });
});
