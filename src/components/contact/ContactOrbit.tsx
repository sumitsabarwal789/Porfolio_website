"use client";

import React, { useEffect, useRef } from "react";
import { useMotionTier } from "@/hooks/useMotionTier";
import { makeBelt, project, ringScale, type Rock, type View } from "@/components/contact/asteroids";

/**
 * The contact page's layout and backdrop: the heading and the message form,
 * with a tilted ring of small rocks orbiting the form (after the 21st.dev
 * "Asteroid Belt Planet" by kedhareswer, written from scratch on 2D canvases).
 * The far side of the ring is drawn on a canvas behind the form, so it shows
 * softly through the frosted glass; the near side on one in front of the page,
 * below the form, never over it. The ring leans a little with the pointer.
 * Static motion draws one still frame.
 */

const ROCKS = { full: 1400, lite: 700, static: 1400 } as const;
const BASE_VIEW: View = { tilt: 0.55 };
/** How far the ring leans with the pointer, radians at the screen's edge. */
const LEAN = 0.06;
/** Light comes from the upper left: unit vector in screen space. */
const LIGHT = { x: -0.62, y: -0.78 };
/** Largest rock, in CSS pixels, round a full-width form; smaller round a narrow one. */
const MAX_ROCK = 11;
const GREYS = 32;

type OrbitProps = {
  /** the page heading and its lines, above the form */
  header: React.ReactNode;
  /** the form the ring orbits */
  children: React.ReactNode;
};

export function ContactOrbit({ header, children }: OrbitProps) {
  const { tier, isReady } = useMotionTier();
  const rootRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = rootRef.current, target = targetRef.current, back = backRef.current, front = frontRef.current;
    if (!isReady || !root || !target || !back || !front || typeof ResizeObserver === "undefined") return;
    const bctx = back.getContext("2d"), fctx = front.getContext("2d");
    if (!bctx || !fctx) return;

    const moving = tier !== "static";
    const rocks: Rock[] = makeBelt(ROCKS[tier]);
    const n = rocks.length;
    const px = new Float32Array(n), py = new Float32Array(n), pz = new Float32Array(n), pr = new Float32Array(n);
    const greys = Array.from({ length: GREYS }, (_, i) => {
      const v = Math.round(40 + (i / (GREYS - 1)) * 150);
      return `rgb(${v}, ${v}, ${Math.min(255, v + 8)})`;
    });
    const view: View = { ...BASE_VIEW };
    const lean = { y: 0 };
    // page size, device pixels, the form's centre and size within the page
    const f = { w: 0, h: 0, dpr: 1, cx: 0, cy: 0, fw: 0, fh: 0, rock: MAX_ROCK };
    let raf = 0;
    let start = 0;

    const resize = () => {
      const w = root.clientWidth, h = root.clientHeight;
      if (w < 10 || h < 10) return;
      const rr = root.getBoundingClientRect(), tr = target.getBoundingClientRect();
      f.w = w;
      f.h = h;
      f.dpr = Math.min(2, window.devicePixelRatio || 1);
      f.cx = tr.left - rr.left + tr.width / 2;
      f.cy = tr.top - rr.top + tr.height / 2;
      f.fw = tr.width;
      f.fh = tr.height;
      f.rock = MAX_ROCK * Math.min(1, tr.width / 576);
      for (const c of [back, front]) {
        c.width = Math.round(w * f.dpr);
        c.height = Math.round(h * f.dpr);
      }
    };

    const drawRocks = (ctx: CanvasRenderingContext2D, nearSide: boolean, sx: number, sy: number) => {
      let last = -1;
      for (let i = 0; i < n; i++) {
        const z = pz[i];
        if (nearSide ? z <= 0 : z > 0) continue;
        const rock = rocks[i];
        const x = f.cx + px[i] * sx, y = f.cy + py[i] * sy;
        // a last guard: nothing in front ever sits on the form
        if (nearSide && Math.abs(x - f.cx) < f.fw / 2 + 4 && Math.abs(y - f.cy) < f.fh / 2 + 4) continue;
        const depth = 1 + z * 0.12;
        const s = Math.max(1, (0.2 + rock.size * 0.8) * f.rock * depth);
        let level = 0.2 + rock.tone * 0.7;
        if (!nearSide) level *= 0.7;
        const k = Math.max(0, Math.min(GREYS - 1, Math.round(level * (GREYS - 1))));
        if (k !== last) {
          ctx.fillStyle = greys[k];
          last = k;
        }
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
        if (s > 4) {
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
      if (!f.w) return;
      view.tilt += (BASE_VIEW.tilt + lean.y * LEAN - view.tilt) * 0.05;
      const { sx, sy } = ringScale(f.fw, f.fh, view);
      for (let i = 0; i < n; i++) {
        const p = project(rocks[i], t, view);
        px[i] = p.x;
        py[i] = p.y;
        pz[i] = p.z;
        pr[i] = p.rot;
      }
      for (const ctx of [bctx, fctx]) {
        ctx.setTransform(f.dpr, 0, 0, f.dpr, 0, 0);
        ctx.clearRect(0, 0, f.w, f.h);
      }

      // a faint haze along the ring, behind everything
      bctx.save();
      bctx.translate(f.cx, f.cy);
      bctx.scale(sx, sy * Math.sin(view.tilt));
      const haze = bctx.createRadialGradient(0, 0, 0.97, 0, 0, 1.28);
      haze.addColorStop(0, "rgba(200, 210, 230, 0)");
      haze.addColorStop(0.4, "rgba(200, 210, 230, 0.06)");
      haze.addColorStop(1, "rgba(200, 210, 230, 0)");
      bctx.fillStyle = haze;
      bctx.beginPath();
      bctx.arc(0, 0, 1.28, 0, Math.PI * 2);
      bctx.fill();
      bctx.restore();

      drawRocks(bctx, false, sx, sy);
      drawRocks(fctx, true, sx, sy);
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
      }, 100);
    });
    ro.observe(root);
    ro.observe(target);

    const onPointer = (e: PointerEvent) => {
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

  return (
    <div ref={rootRef} className="relative overflow-hidden">
      <canvas ref={backRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
      <div className="section-container relative flex min-h-svh flex-col items-center justify-center gap-16 pt-32 pb-40 lg:gap-24">
        {header}
        <div ref={targetRef} className="flex w-full max-w-xl justify-center">
          {children}
        </div>
      </div>
      <canvas ref={frontRef} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true" />
    </div>
  );
}
