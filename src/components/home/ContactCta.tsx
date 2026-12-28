"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { GlassPanel } from "@/components/kit/GlassPanel";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useColorMode } from "@/hooks/useColorMode";
import { PROFILE } from "@/content/site";
import {
  brightness,
  sampleFigure,
  scanBoost,
  seeded,
  stepParticles,
  SPRING,
  type FigureState,
  type Particle,
} from "@/components/home/particles";

/**
 * The home page's closing call to action: a short invitation and a button to
 * the contact page, beside Sumit's avatar redrawn in glowing particles (after
 * the 21st.dev "Particle Agent" by movin). The dots drift while idle, make room
 * for the pointer, and when the visitor reaches for the card they hold still
 * and a band of light sweeps up the figure: it is "listening".
 */

const AVATAR = "/avatar.webp";
/** Grid step between dots, in CSS pixels: smaller is denser. */
const STEP = { full: 3.2, lite: 4.4, static: 3.6 } as const;
/** Dot size in CSS pixels: dim dots small, bright ones (skin, logos, the outline) larger, so the face reads. */
const DOT = { min: 1, max: 2.2 };
/** The part of the avatar shown: head and shoulders, from the top down to this fraction of its height. */
const BUST = 0.6;
/** Seconds the dots take to gather when the figure first comes into view. */
const GATHER = 1.8;
/** Colour bands down the figure, from signal (white) at the top to pulse (grey) at the bottom. */
const BANDS = 6;

/** The figure's colour bands, read from the colour tokens where the figure sits. */
function readBands(el: Element): string[] {
  const styles = getComputedStyle(el);
  const top = hexToRgb(styles.getPropertyValue("--c-signal") || "#ffffff");
  const bottom = hexToRgb(styles.getPropertyValue("--c-pulse") || "#737373");
  return Array.from({ length: BANDS }, (_, i) => {
    const k = i / (BANDS - 1);
    const c = top.map((v, j) => Math.round(v + (bottom[j] - v) * k));
    return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
  });
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function ContactCta() {
  const { tier, isReady } = useMotionTier();
  const { mode } = useColorMode();
  const [state, setState] = useState<FigureState>("idle");
  const rootRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const live = useRef({
    particles: [] as Particle[],
    bands: [] as string[],
    state: "idle" as FigureState,
    pointer: null as { x: number; y: number } | null,
    raf: 0,
    start: 0,
    visible: false,
    w: 0,
    h: 0,
    dpr: 1,
    image: null as HTMLImageElement | null,
  });

  const setFigureState = useCallback((next: FigureState) => {
    live.current.state = next;
    setState(next);
  }, []);

  const draw = useCallback((t: number) => {
    const m = live.current;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
    ctx.clearRect(0, 0, m.w, m.h);
    let band = -1;
    for (const p of m.particles) {
      const b = Math.min(BANDS - 1, Math.floor((p.hy / m.h) * BANDS));
      if (b !== band) {
        band = b;
        ctx.fillStyle = m.bands[b];
      }
      const a = brightness(p, scanBoost(p.hy, t, m.h, m.state));
      const size = DOT.min + (DOT.max - DOT.min) * a * a;
      ctx.globalAlpha = a;
      ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }, []);

  /** Lays the figure out for the box's current size: samples the avatar into dots. */
  const layout = useCallback(
    (scatter: boolean) => {
      const m = live.current;
      const canvas = canvasRef.current;
      const box = boxRef.current;
      const img = m.image;
      if (!canvas || !box || !img) return false;
      const w = box.clientWidth;
      const h = box.clientHeight;
      if (w < 10 || h < 10) return false;
      m.w = w;
      m.h = h;
      m.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * m.dpr);
      canvas.height = Math.round(h * m.dpr);

      // Draw the avatar's head and shoulders at their on-screen size, centred, standing on the
      // bottom edge and fitted to the box, and read the pixels back.
      const sh = Math.round(img.naturalHeight * BUST);
      const scale = Math.min(h / sh, w / img.naturalWidth);
      const dw = Math.round(img.naturalWidth * scale);
      const dh = Math.round(sh * scale);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return false;
      octx.drawImage(img, 0, 0, img.naturalWidth, sh, Math.round((w - dw) / 2), h - dh, dw, dh);
      const pixels = octx.getImageData(0, 0, w, h);
      const rand = seeded(11);
      const ps = sampleFigure(pixels, STEP[tier], rand);
      ps.sort((a, b) => a.hy - b.hy);
      if (scatter) {
        for (const p of ps) {
          p.x = rand() * w;
          p.y = rand() * h;
        }
      }
      m.particles = ps;

      m.bands = readBands(box);
      return true;
    },
    [tier]
  );

  useEffect(() => {
    if (!isReady || typeof IntersectionObserver === "undefined") return;
    const m = live.current;
    const root = rootRef.current;
    const box = boxRef.current;
    if (!root || !box) return;
    const moving = tier !== "static";
    let cancelled = false;
    let laidOut = false;

    const loop = (now: number) => {
      if (!m.start) m.start = now;
      const t = (now - m.start) / 1000;
      const g = Math.min(1, t / GATHER);
      const spring = 0.002 + (SPRING - 0.002) * g * g;
      stepParticles(m.particles, { t, state: m.state, pointer: m.pointer, height: m.h, spring });
      draw(t);
      m.raf = m.visible ? requestAnimationFrame(loop) : 0;
    };
    const run = () => {
      if (!laidOut) return;
      if (!moving) {
        draw(0);
        return;
      }
      if (!m.raf && m.visible) m.raf = requestAnimationFrame(loop);
    };

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      m.image = img;
      // Lay out once it is about to be seen, so the dots gather as the visitor arrives.
      if (m.visible) laidOut = layout(moving);
      run();
    };
    img.src = AVATAR;

    const io = new IntersectionObserver(
      ([entry]) => {
        m.visible = entry.isIntersecting;
        if (m.visible && !laidOut && m.image) laidOut = layout(moving);
        run();
      },
      { threshold: 0.25 }
    );
    io.observe(box);

    let resizeTimer = 0;
    const ro =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
              if (!laidOut || box.clientWidth === m.w) return;
              laidOut = layout(false);
              run();
            }, 150);
          });
    ro?.observe(box);

    return () => {
      cancelled = true;
      io.disconnect();
      ro?.disconnect();
      window.clearTimeout(resizeTimer);
      cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, [isReady, tier, layout, draw]);

  // The visitor reaching for the card (pointer over it, or focus inside it) makes the figure listen.
  useEffect(() => {
    const m = live.current;
    const root = rootRef.current;
    const box = boxRef.current;
    if (!root || !box) return;
    const toCanvas = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      m.pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const enter = () => setFigureState("listening");
    const leave = () => {
      m.pointer = null;
      if (!root.contains(document.activeElement)) setFigureState("idle");
    };
    const focusIn = () => setFigureState("listening");
    const focusOut = (e: FocusEvent) => {
      if (!root.contains(e.relatedTarget as Node | null)) setFigureState("idle");
    };
    root.addEventListener("pointerenter", enter);
    root.addEventListener("pointerleave", leave);
    root.addEventListener("pointermove", toCanvas);
    root.addEventListener("focusin", focusIn);
    root.addEventListener("focusout", focusOut);
    return () => {
      root.removeEventListener("pointerenter", enter);
      root.removeEventListener("pointerleave", leave);
      root.removeEventListener("pointermove", toCanvas);
      root.removeEventListener("focusin", focusIn);
      root.removeEventListener("focusout", focusOut);
    };
  }, [setFigureState]);

  // The bands follow the colour tokens: re-read them when the mode flips (a still figure is redrawn).
  useEffect(() => {
    const m = live.current;
    const box = boxRef.current;
    if (!m.bands.length || !box) return;
    m.bands = readBands(box);
    if (tier === "static" && m.particles.length) draw(0);
  }, [mode, tier, draw]);

  // With static motion nothing loops, so redraw when the state flips: listening lights one still band.
  useEffect(() => {
    if (tier === "static" && live.current.particles.length) draw(0);
  }, [state, tier, draw]);

  return (
    <section
      ref={rootRef}
      id="contact-cta"
      aria-labelledby="contact-cta-title"
      className="section-container section-top scroll-mt-24"
    >
      <GlassPanel className="relative grid items-center gap-8 overflow-hidden p-8 md:grid-cols-2 md:gap-4 md:p-12">
        <span className="pointer-events-none absolute inset-0 hud-grid opacity-20" aria-hidden="true" />

        <span className="relative flex flex-col items-start gap-5">
          <p className="font-mono text-xs uppercase tracking-hud text-accent">03 / Contact</p>
          <h2
            id="contact-cta-title"
            className="font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink md:text-5xl"
          >
            <span className="chrome-text">Got an idea?</span>{" "}
            <span className="block text-ink-muted">
              Let&apos;s build it together<span className="text-accent">.</span>
            </span>
          </h2>
          <p className="max-w-md text-lg text-ink-muted">
            Have a role, a project or a problem you want to talk through? Send me a message and
            let&apos;s see what we can make.
          </p>
          <span className="flex flex-wrap items-center gap-4">
            <Button href="/contact" variant="primary" size="lg" label="Get in touch" />
            <span className="font-mono text-sm text-ink-muted">{PROFILE.location}</span>
          </span>
        </span>

        <span className="relative flex flex-col items-center gap-3" aria-hidden="true">
          <span ref={boxRef} className="relative block h-80 w-full md:h-96">
            <span className="absolute inset-x-0 bottom-0 mx-auto block h-3/4 w-1/2 rounded-full bg-gradient-to-t from-pulse/20 to-signal/10 blur-3xl" />
            <canvas ref={canvasRef} className="relative block size-full" />
          </span>
          <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-hud text-ink-muted">
            <span
              className={
                state === "listening"
                  ? "size-1.5 animate-pulse rounded-full bg-status-listening shadow-glow-listening motion-reduce:animate-none"
                  : "size-1.5 rounded-full bg-status-idle"
              }
            />
            {state === "listening" ? "Listening…" : "Idle"}
          </span>
        </span>
      </GlassPanel>
    </section>
  );
}
