import { describe, expect, it } from "vitest";
import { PANELS, RING, VEIL, isBackFacing, stripsOf, veilOf, type Panel } from "@/components/home/orbit";

describe("orbit ring geometry", () => {
  it("cuts a panel into strips no wider than the step, spanning its arc", () => {
    const panel = PANELS[0];
    const { width, strips } = stripsOf(panel);
    expect(strips.length).toBe(Math.ceil(panel.arc / RING.maxStep));
    expect(strips[0].angle).toBeCloseTo(panel.angle - panel.arc / 2 + panel.arc / strips.length / 2);
    expect(strips.at(-1)!.angle).toBeCloseTo(panel.angle + panel.arc / 2 - panel.arc / strips.length / 2);
    // the flat panel is as wide as its arc
    expect(width).toBeCloseTo((RING.radius * panel.arc * Math.PI) / 180);
  });

  it("shifts the panel inside each strip so the strips tile it edge to edge", () => {
    const { width, strips } = stripsOf(PANELS[1]);
    const slice = width / strips.length;
    expect(strips[1].offset - strips[0].offset).toBeCloseTo(-slice);
  });

  it("knows which panels face away as the ring turns", () => {
    expect(isBackFacing(0, 0)).toBe(false);
    expect(isBackFacing(0, 180)).toBe(true);
    expect(isBackFacing(-90, 0)).toBe(true);
    expect(isBackFacing(-60, 0)).toBe(false);
  });

  it("points every card and tile at content that exists", () => {
    for (const p of PANELS) {
      if (p.kind === "card") expect(p.index).toBeLessThan(6);
      if (p.kind === "tile") expect(p.index).toBeLessThan(2);
    }
  });
});

describe("veilOf", () => {
  const high: Panel = { angle: 0, arc: 20, y: -30, height: 90, kind: "card", index: 0 };
  const low: Panel = { ...high, y: 140, height: 60 };

  it("fades a card to faint glass as it passes in front of the face", () => {
    expect(veilOf(high, 0)).toBeCloseTo(VEIL.min);
  });

  it("fades a plain or gradient panel out completely, so no colour lands on the face", () => {
    expect(veilOf({ ...high, kind: "dark" }, 0)).toBe(0);
    expect(veilOf({ ...high, kind: "glass" }, 0)).toBe(0);
  });

  it("leaves it whole once it has moved off the face, and behind him", () => {
    expect(veilOf(high, 60)).toBe(1);
    expect(veilOf(high, -60)).toBe(1);
    expect(veilOf(high, 180)).toBe(1);
  });

  it("fades smoothly in between, never jumping", () => {
    let last = veilOf(high, -60);
    for (let s = -60; s <= 0; s += 0.5) {
      const v = veilOf(high, s);
      expect(Math.abs(v - last)).toBeLessThan(0.08);
      expect(v).toBeLessThanOrEqual(last + 1e-9);
      last = v;
    }
  });

  it("leaves panels that cross only his torso alone", () => {
    expect(veilOf(low, 0)).toBe(1);
  });

  it("veils the plain and gradient panels that sit at head height", () => {
    const veiled = PANELS.filter((p) => p.kind === "dark" || p.kind === "glass").filter((p) =>
      Array.from({ length: 360 }, (_, s) => veilOf(p, s)).some((v) => v < 0.5)
    );
    expect(veiled.some((p) => p.kind === "dark")).toBe(true);
    expect(veiled.filter((p) => p.kind === "glass").length).toBeGreaterThanOrEqual(2);
  });
});
