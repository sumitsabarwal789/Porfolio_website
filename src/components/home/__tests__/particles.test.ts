import { describe, expect, it } from "vitest";
import {
  brightness,
  sampleFigure,
  scanBoost,
  seeded,
  stepParticles,
  type PixelSource,
} from "@/components/home/particles";

/** A 100×100 image with a solid 40×60 block (grey, with a white top half) in the middle. */
function block(): PixelSource {
  const width = 100, height = 100;
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 20; y < 80; y++) {
    for (let x = 30; x < 70; x++) {
      const i = (y * width + x) * 4;
      const v = y < 50 ? 255 : 40;
      data[i] = data[i + 1] = data[i + 2] = v;
      data[i + 3] = 255;
    }
  }
  return { data, width, height };
}

describe("sampleFigure", () => {
  it("puts dots only inside the figure", () => {
    const ps = sampleFigure(block(), 4);
    expect(ps.length).toBeGreaterThan(80);
    for (const p of ps) {
      expect(p.hx).toBeGreaterThanOrEqual(30);
      expect(p.hx).toBeLessThan(70);
      expect(p.hy).toBeGreaterThanOrEqual(20);
      expect(p.hy).toBeLessThan(80);
    }
  });

  it("starts every dot at home and at rest", () => {
    for (const p of sampleFigure(block(), 4)) {
      expect([p.x, p.y, p.vx, p.vy]).toEqual([p.hx, p.hy, 0, 0]);
    }
  });

  it("is the same figure every time for the same seed", () => {
    const a = sampleFigure(block(), 4, seeded(3)).map((p) => [p.hx, p.hy]);
    const b = sampleFigure(block(), 4, seeded(3)).map((p) => [p.hx, p.hy]);
    expect(a).toEqual(b);
  });

  it("gets denser with a smaller step", () => {
    expect(sampleFigure(block(), 2).length).toBeGreaterThan(sampleFigure(block(), 4).length * 3);
  });

  it("marks the outline as edge and keeps the middle plain", () => {
    const ps = sampleFigure(block(), 4);
    const edges = ps.filter((p) => p.edge);
    const inner = ps.filter((p) => !p.edge);
    expect(edges.length).toBeGreaterThan(0);
    expect(inner.length).toBeGreaterThan(0);
    for (const p of inner) {
      expect(p.hx).toBeGreaterThan(34);
      expect(p.hx).toBeLessThan(66);
    }
  });

  it("reads brightness from the portrait", () => {
    const ps = sampleFigure(block(), 4).filter((p) => !p.edge);
    const top = ps.filter((p) => p.hy < 48);
    const bottom = ps.filter((p) => p.hy > 52);
    expect(Math.min(...top.map((p) => p.shade))).toBeGreaterThan(Math.max(...bottom.map((p) => p.shade)));
  });
});

describe("brightness", () => {
  it("keeps dark parts visible and lights the outline", () => {
    expect(brightness({ shade: 0, edge: false })).toBeGreaterThan(0.2);
    expect(brightness({ shade: 0, edge: true })).toBeGreaterThan(brightness({ shade: 0, edge: false }));
    expect(brightness({ shade: 1, edge: false }, 0.5)).toBe(1);
  });
});

describe("stepParticles", () => {
  it("springs a displaced dot back home", () => {
    const [p] = sampleFigure(block(), 40);
    p.x += 30;
    for (let i = 0; i < 200; i++) stepParticles([p], { t: i / 60, state: "listening", pointer: null, height: 100 });
    expect(Math.abs(p.x - p.hx)).toBeLessThan(1.5);
    expect(Math.abs(p.y - p.hy)).toBeLessThan(1.5);
  });

  it("pushes dots away from the pointer", () => {
    const [p] = sampleFigure(block(), 40);
    const start = p.x;
    stepParticles([p], { t: 0, state: "idle", pointer: { x: p.x - 10, y: p.y }, height: 100 });
    expect(p.x).toBeGreaterThan(start);
  });
});

describe("scanBoost", () => {
  it("lights nothing while idle", () => {
    for (let t = 0; t < 3; t += 0.1) expect(scanBoost(50, t, 100, "idle")).toBe(0);
  });

  it("sweeps a band over every height while listening", () => {
    const lit = (y: number) => Array.from({ length: 48 }, (_, i) => scanBoost(y, i * 0.05, 100, "listening")).some((v) => v > 0.3);
    expect(lit(10)).toBe(true);
    expect(lit(90)).toBe(true);
  });
});
