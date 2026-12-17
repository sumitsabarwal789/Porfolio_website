import { describe, expect, it } from "vitest";
import { fibonacciSphere } from "@/lib/sphere";

describe("fibonacciSphere", () => {
  const count = 500;
  const radius = 2;
  const points = fibonacciSphere(count, radius);

  it("returns three floats per point", () => {
    expect(points).toBeInstanceOf(Float32Array);
    expect(points.length).toBe(count * 3);
  });

  it("puts every point on the sphere's surface", () => {
    for (let i = 0; i < count; i++) {
      const [x, y, z] = [points[i * 3], points[i * 3 + 1], points[i * 3 + 2]];
      expect(Math.hypot(x, y, z)).toBeCloseTo(radius, 5);
    }
  });

  it("spreads points evenly, so their centre sits at the origin", () => {
    const mean = [0, 0, 0];
    for (let i = 0; i < count; i++) {
      for (let a = 0; a < 3; a++) mean[a] += points[i * 3 + a] / count;
    }
    for (const m of mean) expect(Math.abs(m)).toBeLessThan(0.05);
  });
});
