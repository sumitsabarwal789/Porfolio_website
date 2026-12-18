import { describe, expect, it } from "vitest";
import { PANELS, RING, isBackFacing, stripsOf } from "@/components/home/orbit";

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
