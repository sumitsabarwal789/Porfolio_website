"use client";

import React, { useEffect, useRef } from "react";
import { useMotionTier } from "@/hooks/useMotionTier";
import { isHidden, makeBelt, project, seeded, type Rock, type View } from "@/components/contact/asteroids";

/**
 * The contact page's backdrop: a cratered planet in a tilted, turning belt of
 * rocks, over faint stars (after the 21st.dev "Asteroid Belt Planet" by
 * kedhareswer, written from scratch on a 2D canvas). Rocks pass behind the
 * planet and in front of it, inner ones faster; the view leans a little
 * towards the pointer. Static motion draws one still frame.
 */

const ROCKS = { full: 2600, lite: 1300, static: 2600 } as const;
/** The ring's tilt towards the viewer and its turn on screen, radians. */
const BASE_VIEW: View = { tilt: 0.32, roll: -0.38 };
/** How far the view leans with the pointer, radians at the screen's edge. */
const LEAN = { tilt: 0.07, roll: 0.05 };
/** Light comes from the upper left: unit vector in screen space. */
const LIGHT = { x: -0.62, y: -0.78 };
const GREYS = 32;

type Frame = {
  w: number;
  h: number;
  dpr: number;
  cx: number;
  cy: number;
  /** planet radius in CSS pixels */
  R: number;
  planet: HTMLCanvasElement | null;
  stars: HTMLCanvasElement | null;
};

/** Where the planet sits: right of the text on wide screens, small and high on narrow ones. */
function placement(w: number, h: number) {
  if (w >= 1024) return { cx: w * 0.74, cy: h * 0.46, R: Math.min(w, h) * 0.19 };
  // partly off the right edge, clear of the heading
  return { cx: w * 0.96, cy: Math.min(h * 0.17, 150), R: Math.min(w * 0.2, 96) };
}

function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const h = hex.trim().replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) return fallback;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Paints the planet once, at its size: shaded sphere, craters, grain, night side and a cyan rim. */
function paintPlanet(R: number, dpr: number, signal: [number, number, number]): HTMLCanvasElement {
  const pad = Math.ceil(R * 0.35);
  const size = Math.ceil((R + pad) * 2);
  const c = document.createElement("canvas");
  c.width = Math.round(size * dpr);
  c.height = Math.round(size * dpr);
  const g = c.getContext("2d");
  if (!g) return c;
  g.scale(dpr, dpr);
  const o = size / 2;
  const rand = seeded(41);
  const [sr, sg, sb] = signal;

  // atmosphere: a faint cyan haze just outside the limb
  const haze = g.createRadialGradient(o, o, R * 0.95, o, o, R + pad);
  haze.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0.16)`);
  haze.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0)`);
  g.fillStyle = haze;
  g.fillRect(0, 0, size, size);

  g.save();
  g.beginPath();
  g.arc(o, o, R, 0, Math.PI * 2);
  g.clip();

  // the sphere, lit from the upper left
  const base = g.createRadialGradient(o - R * 0.4, o - R * 0.45, R * 0.05, o, o, R * 1.05);
  base.addColorStop(0, "#d9dadf");
  base.addColorStop(0.45, "#9c9ea6");
  base.addColorStop(0.8, "#4a4c54");
  base.addColorStop(1, "#202128");
  g.fillStyle = base;
  g.fillRect(o - R, o - R, R * 2, R * 2);

  // maria: a few broad, darker plains
  for (let i = 0; i < 7; i++) {
    const u = (rand() - 0.5) * 1.5, v = (rand() - 0.5) * 1.5;
    const mr = R * (0.18 + rand() * 0.3);
    const m = g.createRadialGradient(o + u * R, o + v * R, 0, o + u * R, o + v * R, mr);
    m.addColorStop(0, "rgba(20, 22, 30, 0.22)");
    m.addColorStop(1, "rgba(20, 22, 30, 0)");
    g.fillStyle = m;
    g.fillRect(o - R, o - R, R * 2, R * 2);
  }

  // craters, foreshortened towards the limb: a shadowed bowl and a lit far rim
  for (let i = 0; i < 110; i++) {
    const u = rand() * 2 - 1, v = rand() * 2 - 1;
    const d = Math.hypot(u, v);
    if (d > 0.97) continue;
    const cr = R * (0.012 + Math.pow(rand(), 3) * 0.11);
    const squash = Math.sqrt(1 - d * d);
    const angle = Math.atan2(v, u);
    const x = o + u * R, y = o + v * R;
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    g.scale(Math.max(0.25, squash), 1);
    g.beginPath();
    g.arc(LIGHT.x * cr * 0.15, LIGHT.y * cr * 0.15, cr, 0, Math.PI * 2);
    g.fillStyle = "rgba(15, 16, 22, 0.28)";
    g.fill();
    g.beginPath();
    g.arc(0, 0, cr, 0, Math.PI * 2);
    g.lineWidth = Math.max(0.6, cr * 0.18);
    g.strokeStyle = "rgba(235, 237, 245, 0.16)";
    g.stroke();
    g.restore();
  }

  // grain
  for (let i = 0; i < R * R * 0.5; i++) {
    const x = o - R + rand() * R * 2, y = o - R + rand() * R * 2;
    g.fillStyle = rand() < 0.5 ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.08)";
    g.fillRect(x, y, 1, 1);
  }

  // the night side
  const night = g.createRadialGradient(o - R * 0.55, o - R * 0.6, R * 0.2, o - R * 0.3, o - R * 0.3, R * 2.1);
  night.addColorStop(0, "rgba(5, 6, 10, 0)");
  night.addColorStop(0.3, "rgba(5, 6, 10, 0.12)");
  night.addColorStop(0.52, "rgba(5, 6, 10, 0.78)");
  night.addColorStop(0.72, "rgba(5, 6, 10, 0.96)");
  night.addColorStop(1, "rgba(5, 6, 10, 1)");
  g.fillStyle = night;
  g.fillRect(o - R, o - R, R * 2, R * 2);
  g.restore();

  // a thin cyan rim on the dark side, the site's signal colour catching the edge
  const rim = g.createLinearGradient(o - R, o - R, o + R, o + R);
  rim.addColorStop(0, `rgba(${sr}, ${sg}, ${sb}, 0)`);
  rim.addColorStop(0.6, `rgba(${sr}, ${sg}, ${sb}, 0.05)`);
  rim.addColorStop(1, `rgba(${sr}, ${sg}, ${sb}, 0.55)`);
  g.beginPath();
  g.arc(o, o, R - 0.5, 0, Math.PI * 2);
  g.lineWidth = 1.5;
  g.strokeStyle = rim;
  g.stroke();
  return c;
}

/** Paints a sparse, faint star field once. */
function paintStars(w: number, h: number, dpr: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = Math.round(w * dpr);
  c.height = Math.round(h * dpr);
  const g = c.getContext("2d");
  if (!g) return c;
  g.scale(dpr, dpr);
  const rand = seeded(97);
  const count = Math.round((w * h) / 5200);
  for (let i = 0; i < count; i++) {
    const big = rand() < 0.06;
    g.fillStyle = `rgba(226, 232, 245, ${0.12 + rand() * (big ? 0.6 : 0.35)})`;
    const s = big ? 1.6 : 1;
    g.fillRect(rand() * w, rand() * h, s, s);
  }
  return c;
}

export function ContactPlanet() {
  const { tier, isReady } = useMotionTier();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isReady || !canvas || typeof ResizeObserver === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const moving = tier !== "static";
    const rocks: Rock[] = makeBelt(ROCKS[tier]);
    const n = rocks.length;
    const px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n), pr = new Float32Array(n);
    const greys = Array.from({ length: GREYS }, (_, i) => {
      const v = Math.round(40 + (i / (GREYS - 1)) * 150);
      return `rgb(${v}, ${v}, ${Math.min(255, v + 8)})`;
    });
    const styles = getComputedStyle(document.documentElement);
    const signal = hexToRgb(styles.getPropertyValue("--c-signal"), [34, 211, 238]);

    const f: Frame = { w: 0, h: 0, dpr: 1, cx: 0, cy: 0, R: 0, planet: null, stars: null };
    const view: View = { ...BASE_VIEW };
    const lean = { x: 0, y: 0 };
    let raf = 0;
    let start = 0;

    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (w < 10 || h < 10) return;
      f.w = w;
      f.h = h;
      f.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * f.dpr);
      canvas.height = Math.round(h * f.dpr);
      Object.assign(f, placement(w, h));
      f.planet = paintPlanet(f.R, f.dpr, signal);
      f.stars = paintStars(w, h, f.dpr);
    };

    const drawRocks = (front: boolean) => {
      const { cx, cy, R } = f;
      let last = -1;
      for (let i = 0; i < n; i++) {
        const z = pz[i];
        if (front ? z < 0 : z >= 0) continue;
        if (!front && isHidden({ x: px[i], y: py[i], z, rot: 0 })) continue;
        const rock = rocks[i];
        const scale = 1 + z * 0.09;
        const s = Math.max(0.7, rock.size * R * scale * 2.2);
        // paler with tone, dimmer far away and in the planet's shadow (behind it, away from the light)
        const shadowed = z < 0 && px[i] * LIGHT.x + py[i] * LIGHT.y > 0 && Math.abs(px[i] * LIGHT.y - py[i] * LIGHT.x) < 1;
        let level = 0.2 + rock.tone * 0.7;
        if (z < 0) level *= 0.72;
        if (shadowed) level *= 0.35;
        const k = Math.max(0, Math.min(GREYS - 1, Math.round(level * (GREYS - 1))));
        if (k !== last) {
          ctx.fillStyle = greys[k];
          last = k;
        }
        const x = cx + px[i] * R, y = cy + py[i] * R;
        if (s < 1.8) {
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
          continue;
        }
        const corners = rock.shape.length;
        ctx.beginPath();
        for (let c = 0; c < corners; c++) {
          const a = pr[i] + (c / corners) * Math.PI * 2;
          const rr = rock.shape[c] * s * 0.5;
          const vx = x + Math.cos(a) * rr, vy = y + Math.sin(a) * rr;
          if (c === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.fill();
        if (s > 4 && !shadowed) {
          // a lit face towards the light
          ctx.fillStyle = greys[Math.min(GREYS - 1, k + 8)];
          ctx.beginPath();
          ctx.arc(x + LIGHT.x * s * 0.15, y + LIGHT.y * s * 0.15, s * 0.22, 0, Math.PI * 2);
          ctx.fill();
          last = -1;
        }
      }
    };

    const draw = (t: number) => {
      if (!f.planet || !f.stars) return;
      const { w, h, dpr, cx, cy, R } = f;
      view.tilt += (BASE_VIEW.tilt + lean.y * LEAN.tilt - view.tilt) * 0.05;
      view.roll += (BASE_VIEW.roll + lean.x * LEAN.roll - view.roll) * 0.05;
      for (let i = 0; i < n; i++) {
        const p = project(rocks[i], t, view);
        px[i] = p.x;
        py[i] = p.y;
        pz[i] = p.z;
        pr[i] = p.rot;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(f.stars, 0, 0, w, h);

      // dust haze along the ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(view.roll);
      ctx.scale(1, Math.max(0.05, Math.sin(view.tilt)));
      const haze = ctx.createRadialGradient(0, 0, R * 1.3, 0, 0, R * 2.7);
      haze.addColorStop(0, "rgba(200, 210, 230, 0)");
      haze.addColorStop(0.35, "rgba(200, 210, 230, 0.07)");
      haze.addColorStop(1, "rgba(200, 210, 230, 0)");
      ctx.fillStyle = haze;
      ctx.beginPath();
      ctx.arc(0, 0, R * 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      drawRocks(false);
      const ps = f.planet.width / dpr;
      ctx.drawImage(f.planet, cx - ps / 2, cy - ps / 2, ps, ps);
      drawRocks(true);
    };

    const loop = (now: number) => {
      if (!start) start = now;
      draw((now - start) / 1000);
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (moving) raf = requestAnimationFrame(loop);
    else draw(0);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (!moving) draw(0);
      }, 120);
    });
    ro.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      lean.x = (e.clientX / window.innerWidth) * 2 - 1;
      lean.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    if (moving) window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [isReady, tier]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />;
}
