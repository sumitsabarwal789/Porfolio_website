/**
 * Geometry of the home hero's card ring, after the 21st.dev "Orbit Hero"
 * (floodesign). Each panel is an arc of a cylinder: it is cut into thin
 * vertical strips, each turned to its own angle, so the flat card bends.
 * Angles are in degrees; lengths in px of the 1440px-wide scene.
 */

export const RING = {
  radius: 339,
  /** widest angle one strip may cover; smaller bends more smoothly */
  maxStep: 3.4,
  tiltX: 15.7,
  tiltZ: -2.8,
} as const;

export type PanelKind = "card" | "tile" | "glass" | "dark";

export type Panel = {
  /** centre of the panel round the ring */
  angle: number;
  /** how far round the ring it reaches */
  arc: number;
  /** vertical centre, from the ring's centre */
  y: number;
  height: number;
  kind: PanelKind;
  /** card: which of the hero's stack cards; tile: which project screenshot */
  index?: number;
};

export const PANELS: Panel[] = [
  { angle: -18.1, arc: 33.5, y: -34.3, height: 84.2, kind: "card", index: 0 },
  { angle: -4.9, arc: 29.2, y: 102, height: 74.5, kind: "card", index: 1 },
  { angle: 47.3, arc: 38.9, y: 43.6, height: 74.1, kind: "card", index: 2 },
  { angle: -41.5, arc: 29.6, y: 86.4, height: 89.7, kind: "tile", index: 0 },
  { angle: 44.3, arc: 29, y: 157.6, height: 75.6, kind: "tile", index: 1 },
  { angle: -103.8, arc: 24, y: -30, height: 92, kind: "card", index: 3 },
  { angle: 112.6, arc: 20.8, y: -22, height: 90, kind: "dark" },
  { angle: -105.2, arc: 21, y: 90.9, height: 73, kind: "tile", index: 1 },
  { angle: -127.3, arc: 16, y: 72.5, height: 78, kind: "glass" },
  { angle: 115.5, arc: 25, y: 120, height: 70, kind: "card", index: 4 },
  { angle: 150, arc: 22, y: -30, height: 92, kind: "card", index: 5 },
  { angle: 178, arc: 26, y: 70, height: 84, kind: "tile", index: 0 },
  { angle: -150, arc: 22, y: -25, height: 100, kind: "glass" },
  { angle: -175, arc: 18, y: 150, height: 50, kind: "glass" },
];

export type Strip = {
  /** this strip's angle round the ring */
  angle: number;
  /** strip width: the chord of its arc, with 1.2px of overlap to hide seams */
  width: number;
  left: number;
  top: number;
  /** distance out from the ring's axis */
  z: number;
  /** where the full panel sits inside this strip, so the strip shows its own slice */
  offset: number;
};

/** The panel's flat width and the strips it is cut into. */
export function stripsOf(p: Panel, radius: number = RING.radius): { width: number; strips: Strip[] } {
  const rad = Math.PI / 180;
  const n = Math.ceil(p.arc / RING.maxStep);
  const d = p.arc / n;
  const width = radius * p.arc * rad;
  const slice = width / n;
  const chord = 2 * radius * Math.sin((d * rad) / 2) + 1.2;
  const z = radius * Math.cos((d * rad) / 2);
  const strips = Array.from({ length: n }, (_, i) => ({
    angle: p.angle - p.arc / 2 + d * (i + 0.5),
    width: chord,
    left: -chord / 2,
    top: p.y - p.height / 2,
    z,
    offset: -(i * slice) - (chord - slice) / 2,
  }));
  return { width, strips };
}

/** Whether a panel faces away from the viewer once the ring has turned by spin. */
export function isBackFacing(panelAngle: number, spin: number): boolean {
  return Math.cos(((panelAngle + spin) * Math.PI) / 180) < 0.02;
}
