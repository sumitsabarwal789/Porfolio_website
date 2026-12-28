import React from "react";
import type { DatabaseStory, DbLink, DbTable } from "@/content/databases";

// Drawing units of the SVG's viewBox, not screen pixels.
const BOX = { width: 290, header: 40, row: 28, foot: 8 };
const GUTTER = { x: 105, y: 72 };
const EDGE = 12;
const WIDTH = BOX.width * 3 + GUTTER.x * 2 + EDGE * 2;

// The upper middle table sits two rows lower, so its lines never run over its neighbours' lines.
const DROP = BOX.row * 2;

const heightOf = (t: DbTable) => BOX.header + t.fields.length * BOX.row + BOX.foot;

type Placed = DbTable & { x: number; y: number; height: number };

function place(tables: DbTable[]) {
  const isTwoRows = (col: number) => tables.filter((t) => t.col === col).length > 1;
  const dropOf = (t: DbTable) => (t.col === 1 && t.row === 0 && isTwoRows(1) ? DROP : 0);
  const topHeight = Math.max(
    ...tables.filter((t) => t.row === 0 && isTwoRows(t.col)).map((t) => dropOf(t) + heightOf(t))
  );
  const total = Math.max(
    ...tables.map((t) => (t.row === 0 ? 0 : topHeight + GUTTER.y) + heightOf(t))
  );
  const placed = tables.map((t): Placed => {
    const height = heightOf(t);
    // a table alone in its column sits halfway down
    const y = !isTwoRows(t.col) ? (total - height) / 2 : t.row === 0 ? dropOf(t) : topHeight + GUTTER.y;
    return { ...t, height, x: EDGE + t.col * (BOX.width + GUTTER.x), y: EDGE + y };
  });
  return { placed, height: total + EDGE * 2 };
}

/** The line for one link, plus where each end meets its table and which way it leaves. */
function route(link: DbLink, tables: Placed[]) {
  const end = (path: string) => {
    const [name, field] = path.split(".");
    const table = tables.find((t) => t.name === name);
    const index = table?.fields.findIndex(([f]) => f === field) ?? -1;
    if (!table || index < 0) throw new Error(`Unknown field in database diagram: ${path}`);
    return { table, y: table.y + BOX.header + (index + 0.5) * BOX.row };
  };
  const a = end(link.from);
  const b = end(link.to);

  if (a.table.col === b.table.col) {
    const x = a.table.x + BOX.width / 2;
    const [y1, y2] = [a.table.y + a.table.height, b.table.y];
    return { d: `M${x} ${y1}V${y2}`, from: { x, y: y1, angle: 90 }, to: { x, y: y2, angle: -90 } };
  }
  const isRight = b.table.col > a.table.col;
  const x1 = a.table.x + (isRight ? BOX.width : 0);
  const x2 = b.table.x + (isRight ? 0 : BOX.width);
  const bend = (x1 + x2) / 2 + (a.table.row === b.table.row ? 12 : -12);
  return {
    d: `M${x1} ${a.y}H${bend}V${b.y}H${x2}`,
    from: { x: x1, y: a.y, angle: isRight ? 0 : 180 },
    to: { x: x2, y: b.y, angle: isRight ? 180 : 0 },
  };
}

/** A bar for "one", a three-toed fork for "many", drawn pointing away from the table. */
function End({ x, y, angle, isMany }: { x: number; y: number; angle: number; isMany: boolean }) {
  return (
    <path
      d={isMany ? "M0 -8L14 0L0 8" : "M10 -7V7"}
      transform={`translate(${x} ${y}) rotate(${angle})`}
      className="fill-none stroke-accent"
      strokeWidth={1.5}
    />
  );
}

const describe = ({ from, to, isMany, isLoose }: DbLink) => {
  const [a, b] = [from.split(".")[0], to.split(".")[0]];
  return isLoose
    ? `${b} keeps a copy of details from ${a}`
    : `one ${a} has ${isMany ? "many" : "at most one"} ${b}`;
};

/** A picture of a project's tables and how they connect. */
export function DatabaseDiagram({ title, database }: { title: string; database: DatabaseStory }) {
  const { placed, height } = place(database.tables);
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      role="img"
      aria-label={`${title} database diagram: ${database.links.map(describe).join("; ")}.`}
      className="h-auto w-full min-w-[56rem] font-mono"
    >
      {placed.map((t) => (
        <g key={t.name}>
          <rect x={t.x} y={t.y} width={BOX.width} height={t.height} rx={10} className="fill-void stroke-ink-muted" />
          <path
            d={`M${t.x} ${t.y + BOX.header}V${t.y + 10}a10 10 0 0 1 10 -10H${t.x + BOX.width - 10}a10 10 0 0 1 10 10V${t.y + BOX.header}Z`}
            className="fill-ink"
          />
          <text x={t.x + 14} y={t.y + 26} fontSize={16} fontWeight={700} className="fill-void">
            {t.name}
          </text>
          {t.fields.map(([name, type], i) => {
            const y = t.y + BOX.header + (i + 0.5) * BOX.row + 5;
            return (
              <React.Fragment key={name}>
                <text x={t.x + 14} y={y} fontSize={14} fontWeight={i === 0 ? 700 : 400} className="fill-ink">
                  {name}
                </text>
                <text x={t.x + BOX.width - 14} y={y} fontSize={13} textAnchor="end" className="fill-ink-muted">
                  {type}
                </text>
              </React.Fragment>
            );
          })}
        </g>
      ))}
      {database.links.map((link, i) => {
        const { d, from, to } = route(link, placed);
        return (
          <g key={`${link.from}-${link.to}`}>
            <path d={d} className="fill-none stroke-accent" strokeWidth={1.5} strokeOpacity={0.65} strokeDasharray={link.isLoose ? "5 5" : undefined} />
            <path d={d} pathLength={1} className="flow-line" style={{ animationDelay: `${i * 0.7}s` }} />
            <End {...from} isMany={false} />
            <End {...to} isMany={link.isMany} />
          </g>
        );
      })}
    </svg>
  );
}
