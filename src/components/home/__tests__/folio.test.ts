import { describe, expect, it } from "vitest";
import { COMPACT_WIDTH, PRINT_RATIO, layoutFor, pose, restState, step } from "@/components/home/folio";

/** Run the springs until they settle (or give up after 10 s of simulated time). */
function settle(open: boolean, n = 2) {
  const S = restState(n, !open);
  let t = 0;
  while (!step(S, open, 16) && t < 10000) t += 16;
  return { S, t };
}

describe("projects folder maths", () => {
  it("lays prints side by side on a wide stage and in two columns on a phone", () => {
    const wide = layoutFor(1440, 860, 2);
    expect(wide.compact).toBe(false);
    expect(wide.cards[0].y).toBeCloseTo(wide.cards[1].y);
    expect(wide.cards[0].x).toBeLessThan(wide.cards[1].x);

    const phone = layoutFor(390, 760, 4);
    expect(phone.compact).toBe(true);
    expect(phone.cards[2].y).toBeGreaterThan(phone.cards[0].y);
  });

  it("keeps prints at their ratio and inside the stage", () => {
    for (const [W, H] of [[1440, 860], [1024, 768], [390, 760]]) {
      const L = layoutFor(W, H, 2);
      expect(L.ph / L.pw).toBeCloseTo(PRINT_RATIO, 1);
      for (const c of L.cards) {
        expect(c.x - L.pw / 2).toBeGreaterThanOrEqual(0);
        expect(c.x + L.pw / 2).toBeLessThanOrEqual(W);
      }
    }
  });

  it("opens all the way and comes to rest", () => {
    const { S, t } = settle(true);
    expect(t).toBeLessThan(10000);
    expect(S.cover).toBe(1);
    expect(S.clip).toBe(1);
    expect(S.prints).toEqual([1, 1]);
  });

  it("closes all the way and comes to rest", () => {
    const { S, t } = settle(false);
    expect(t).toBeLessThan(10000);
    expect(S.cover).toBe(0);
    expect(S.clip).toBe(0);
    expect(S.prints).toEqual([0, 0]);
  });

  it("pulls the clip off before the cover moves", () => {
    const S = restState(2, false);
    step(S, true, 60);
    expect(S.clip).toBeGreaterThan(0);
    expect(S.cover).toBe(0);
  });

  it("shows the cover's face only while it is closed past edge-on", () => {
    const L = layoutFor(1440, 860, 2);
    expect(pose(L, restState(2, false), 0).front).toBe(true);
    expect(pose(L, restState(2, true), 0).front).toBe(false);
  });

  it("puts the open prints where the layout spreads them", () => {
    const L = layoutFor(1440, 860, 2);
    const P = pose(L, restState(2, true), 0);
    P.prints.forEach((p, i) => {
      expect(p.x).toBeCloseTo(L.cards[i].x);
      expect(p.y).toBeCloseTo(L.cards[i].y);
    });
  });

  it("treats anything narrower than the compact width as a phone", () => {
    expect(layoutFor(COMPACT_WIDTH - 1, 800, 2).compact).toBe(true);
    expect(layoutFor(COMPACT_WIDTH, 800, 2).compact).toBe(false);
  });
});
