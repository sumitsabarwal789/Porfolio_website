"use client";

import React, { useEffect, useRef } from "react";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useColorMode } from "@/hooks/useColorMode";
import { BALLS, ballAt, POINTER_R, shade, SMOOTH, surface, type Placed } from "@/components/contact/blobs";

/**
 * The contact page's blobs: liquid chrome spheres that drift and melt into each
 * other, lit from the upper left with a faint light rim on their shadowed edge
 * (after the 21st.dev "Neural Access Login" by shivendra9795kumar, written
 * from scratch). One more blob follows the pointer and merges with the rest.
 * Drawn at low resolution and scaled up, which also softens the edges.
 * Static motion draws one still frame.
 */

/** Canvas pixels per field sample: higher is cheaper and softer. */
const SAMPLE = { full: 3, lite: 4, static: 3 } as const;
/** Darkest and brightest steel of the blobs, 0..255. */
const DARK = 18;
const LIGHT_GREY = 228;

function hexToRgb(hex: string, fallback: [number, number, number]): [number, number, number] {
  const h = hex.trim().replace("#", "");
  if (!/^[0-9a-f]{6}$/i.test(h)) return fallback;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function ContactBlobs({ className }: { className?: string }) {
  const { tier, isReady } = useMotionTier();
  // the rim takes the accent colour, so redraw when the mode flips
  const { mode } = useColorMode();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isReady || !canvas || typeof ResizeObserver === "undefined") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const moving = tier !== "static";
    const step = SAMPLE[tier];
    const [sr, sg, sb] = hexToRgb(getComputedStyle(document.documentElement).getPropertyValue("--c-signal"), [255, 255, 255]);

    const small = document.createElement("canvas");
    const sctx = small.getContext("2d");
    if (!sctx) return;
    let img: ImageData | null = null;
    let w = 0, h = 0, m = 0, dpr = 1;
    // the pointer blob: where it is, where it is going, and whether the pointer is over the canvas
    const pointer = { x: 0.68, y: 0.6, tx: 0.68, ty: 0.6, on: false };
    let raf = 0, start = 0;

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (w < 10 || h < 10) return;
      m = Math.min(w, h);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      small.width = Math.ceil(w / step);
      small.height = Math.ceil(h / step);
      img = sctx.createImageData(small.width, small.height);
    };

    const draw = (t: number) => {
      if (!img) return;
      // the pointer blob eases towards the pointer, or idles round the cluster when it is away
      if (!pointer.on) {
        pointer.tx = 0.66 + Math.sin(t * 0.19) * 0.12;
        pointer.ty = 0.55 + Math.cos(t * 0.23) * 0.16;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      const sw = small.width, sh = small.height;
      // place the balls in small-canvas pixels
      const unit = m / step;
      const balls: Placed[] = BALLS.map((b) => {
        const p = ballAt(b, t);
        return { x: (p.x * w) / step, y: (p.y * h) / step, r: b.r * unit };
      });
      balls.push({ x: (pointer.x * w) / step, y: (pointer.y * h) / step, r: POINTER_R * unit });
      const k = SMOOTH * unit;

      const data = img.data;
      for (let y = 0; y < sh; y++) {
        for (let x = 0; x < sw; x++) {
          const i = (y * sw + x) * 4;
          const sf = surface(x + 0.5, y + 0.5, balls, k);
          if (sf.d > 1) {
            data[i + 3] = 0;
            continue;
          }
          const s = shade(sf);
          const grey = DARK + (LIGHT_GREY - DARK) * s.chrome;
          const rim = s.rim * 0.3;
          data[i] = Math.min(255, grey * 0.95 + sr * rim);
          data[i + 1] = Math.min(255, grey + sg * rim);
          data[i + 2] = Math.min(255, grey * 1.04 + 6 + sb * rim);
          data[i + 3] = Math.round(s.alpha * 255);
        }
      }
      sctx.putImageData(img, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
    };

    // asleep while scrolled off screen (phones, where the form sits below it)
    let visible = true;
    const loop = (now: number) => {
      if (!start) start = now;
      draw((now - start) / 1000);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    resize();
    if (moving) raf = requestAnimationFrame(loop);
    else draw(0);

    const io =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible && moving && !raf) raf = requestAnimationFrame(loop);
          });
    io?.observe(canvas);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (!moving) draw(0);
      }, 100);
    });
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      pointer.on = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      if (pointer.on) {
        pointer.tx = x;
        pointer.ty = y;
      }
    };
    if (moving) window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io?.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
      window.removeEventListener("pointermove", onMove);
    };
  }, [isReady, tier, mode]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
