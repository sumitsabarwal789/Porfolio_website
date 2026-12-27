"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Image, { getImageProps } from "next/image";
import {
  IconBolt,
  IconBrandDocker,
  IconBrandNextjs,
  IconBrandNodejs,
  IconBrandTypescript,
  IconDatabase,
  type Icon,
} from "@tabler/icons-react";
import { Button } from "@astryxdesign/core/Button";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useIntroOnce } from "@/hooks/useIntroOnce";
import { PROFILE, PROJECTS } from "@/content/site";
import { IntroOverlay } from "./IntroOverlay";
import { PANELS, isBackFacing, stripsOf, veilOf, type Panel } from "./orbit";

/**
 * Home hero, after the 21st.dev "Orbit Hero" (floodesign): an editorial
 * headline over Sumit's avatar, backlit by a glow and wrapped in a slowly
 * turning 3D ring of curved cards (the stack) and project screenshots, with
 * two floating notes, lines that draw in and a turning badge. Static motion (reduced motion, no WebGL,
 * before the tier is known) shows the ring still and skips the entrance.
 */

/** Seconds for one full turn of the ring. */
const RING_SECONDS = 90;
/** The scene is drawn at 1440px wide and scaled to fit: full size from this width up. */
const SCENE_FULL_WIDTH = 1100;
const SCENE_MIN_SCALE = 0.42;

const STACK: { icon: Icon; title: string; note: string }[] = [
  { icon: IconBrandNextjs, title: "Next.js", note: "App Router and SSR." },
  { icon: IconBrandTypescript, title: "TypeScript", note: "Typed end to end." },
  { icon: IconBrandNodejs, title: "Node.js", note: "APIs that scale." },
  { icon: IconDatabase, title: "PostgreSQL", note: "Data that holds." },
  { icon: IconBrandDocker, title: "Docker", note: "Ships anywhere." },
  { icon: IconBolt, title: "Redis", note: "Fast by default." },
];

/** "A, B & C" */
const PROJECT_TITLES = PROJECTS.map((p) => p.title).join(", ").replace(/, ([^,]*)$/, " & $1");

/** Screenshot tiles are painted as backgrounds, so ask next/image for its optimised URLs. */
const SHOTS = PROJECTS.map((p) => getImageProps({ src: p.image, alt: "", width: 384, height: 216 }).props.src);

const GEOMETRY = PANELS.map((p) => ({ panel: p, ...stripsOf(p) }));

const px = (v: number) => v.toFixed(2) + "px";

function PanelFace({ panel }: { panel: Panel }) {
  if (panel.kind === "card") {
    const { icon: CardIcon, title, note } = STACK[panel.index ?? 0];
    return (
      <span className="orbit-face orbit-face--glass">
        <span className="flex h-full items-center gap-3 px-5">
          <span className="orbit-icon flex size-7 shrink-0 items-center justify-center rounded-lg text-void">
            <CardIcon size={15} stroke={2} />
          </span>
          <span className="flex flex-col gap-1 whitespace-nowrap">
            <span className="text-base font-bold uppercase leading-none tracking-tight text-ink">{title}</span>
            <span className="text-xs leading-none text-ink-muted">{note}</span>
          </span>
        </span>
      </span>
    );
  }
  if (panel.kind === "tile") {
    return <span className="orbit-face orbit-face--tile" data-src={SHOTS[(panel.index ?? 0) % SHOTS.length]} />;
  }
  return <span className={`orbit-face orbit-face--${panel.kind}`} />;
}

export function Hero() {
  const { tier, isReady } = useMotionTier();
  const { isShowing, dismiss } = useIntroOnce(tier, isReady);
  const isMoving = isReady && tier !== "static";

  const sceneRef = useRef<HTMLDivElement>(null);
  const spinRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasShowing = useRef(false);

  // After the intro, hand keyboard focus to the heading it covered.
  useEffect(() => {
    if (isShowing) wasShowing.current = true;
    else if (wasShowing.current) headingRef.current?.focus();
  }, [isShowing]);

  const endIntro = useCallback(() => dismiss(), [dismiss]);

  // Scale the 1440px scene to the section's width.
  useLayoutEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const fit = () => {
      const s = Math.min(1, Math.max(SCENE_MIN_SCALE, scene.clientWidth / SCENE_FULL_WIDTH));
      scene.style.setProperty("--orbit-s", String(s));
    };
    fit();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }
    const ro = new ResizeObserver(fit);
    ro.observe(scene);
    return () => ro.disconnect();
  }, []);

  // Bend each panel round the ring: place its strips, and shift the panel inside each strip to that strip's slice.
  useLayoutEffect(() => {
    const spin = spinRef.current;
    if (!spin) return;
    const panels = Array.from(spin.children) as HTMLElement[];
    panels.forEach((panelEl, pi) => {
      const { panel, width, strips } = GEOMETRY[pi];
      (Array.from(panelEl.children) as HTMLElement[]).forEach((stripEl, si) => {
        const st = strips[si];
        stripEl.style.width = px(st.width);
        stripEl.style.height = px(panel.height);
        stripEl.style.left = px(st.left);
        stripEl.style.top = px(st.top);
        stripEl.style.transform = `rotateY(${st.angle.toFixed(3)}deg) translateZ(${px(st.z)})`;
        const face = stripEl.firstElementChild as HTMLElement;
        face.style.left = px(st.offset);
        face.style.width = px(width);
        face.style.height = px(panel.height);
        if (face.dataset.src) face.style.backgroundImage = `url(${JSON.stringify(face.dataset.src)})`;
      });
    });
  }, []);

  // Turn the ring; back-facing panels drop their content, and panels passing in front of the
  // avatar's face fade to faint glass so they never hide it. Still for static motion, asleep off screen.
  useEffect(() => {
    const spin = spinRef.current;
    if (!spin || !isReady) return;
    const panels = Array.from(spin.children) as HTMLElement[];
    const back: (boolean | null)[] = panels.map(() => null);
    const veil: number[] = panels.map(() => -1);
    const place = (a: number) => {
      spin.style.transform = `rotateY(${a.toFixed(2)}deg)`;
      panels.forEach((el, i) => {
        const b = isBackFacing(PANELS[i].angle, a);
        if (b !== back[i]) {
          back[i] = b;
          el.classList.toggle("is-back", b);
        }
        // rounded, so the style is only touched when the fade visibly changes
        const v = Math.round(veilOf(PANELS[i], a) * 50) / 50;
        if (v !== veil[i]) {
          veil[i] = v;
          el.style.setProperty("--veil", String(v));
        }
      });
    };
    place(0);
    if (!isMoving) return;

    const speed = 360 / RING_SECONDS;
    let angle = 0;
    let last = performance.now();
    let raf = 0;
    let visible = true;
    const tick = (now: number) => {
      angle = (angle + (Math.min(64, now - last) / 1000) * speed) % 360;
      last = now;
      place(angle);
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      if (visible && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    });
    io.observe(spin);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [isReady, isMoving]);

  // The entrance waits for the intro to finish; static motion has none.
  const motion = !isReady ? "pending" : !isMoving ? "off" : isShowing ? "pending" : "on";

  return (
    <section aria-labelledby="hero-title" data-motion={motion} className="orbit-root relative overflow-hidden">
      {isShowing && <IntroOverlay name={PROFILE.name} onDone={endIntro} />}

      <div className="orbit-grid pointer-events-none absolute inset-0 hud-grid opacity-30" aria-hidden="true" />

      <div className="orbit-rise section-container relative z-10 flex flex-col items-center gap-6 pt-24 text-center md:pt-28">
        <p className="font-mono text-xs uppercase tracking-hud text-signal">
          {"// "}
          {PROFILE.role}
        </p>
        <h1
          id="hero-title"
          ref={headingRef}
          tabIndex={-1}
          className="text-balance font-display text-4xl font-bold uppercase leading-none tracking-tight text-ink outline-none sm:text-6xl lg:text-7xl"
        >
          <span className="chrome-text chrome-glint block">{PROFILE.name}</span>{" "}
          <span className="block text-ink-muted">
            builds for the web<span className="text-signal">.</span>
          </span>
        </h1>
        <p className="max-w-xl text-base text-ink-muted md:text-lg">{PROFILE.tagline}</p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button href="#projects" variant="primary" size="lg" label="View projects" />
          <Button href="/contact" variant="secondary" size="lg" label="Hire me" />
          <Button href={PROFILE.resumeUrl} target="_blank" rel="noopener noreferrer" variant="secondary" size="lg" label="Résumé" />
        </div>
      </div>

      <div ref={sceneRef} className="orbit-scene" aria-hidden="true">
        <div className="orbit-stage">
          <svg className="orbit-lines hidden xl:block" viewBox="0 0 1440 520">
            <path className="orbit-line" pathLength={1} d="M210 236C210 300 262 352 430 336" />
            <path className="orbit-line" pathLength={1} d="M1232 330C1230 372 1180 398 1010 392" />
            <path className="orbit-pulse" pathLength={1} d="M210 236C210 300 262 352 430 336" />
            <path className="orbit-pulse orbit-pulse--late" pathLength={1} d="M1232 330C1230 372 1180 398 1010 392" />
          </svg>

          {/* the halo stays out of the 3D world: there it would share the avatar's depth, and phones may paint it over his face */}
          <span className="orbit-glow" />
          <div className="orbit-world">
            <div className="orbit-depth">
              <Image
                src="/avatar-mono.webp"
                alt=""
                width={436}
                height={917}
                sizes="240px"
                priority
                className="orbit-avatar"
                draggable={false}
              />
              <div className="orbit-axle">
                <div className="orbit-tilt">
                  <span className="orbit-path" />
                  <div ref={spinRef} className="orbit-spin">
                    {GEOMETRY.map(({ panel, strips }, pi) => (
                      <div key={pi} className="orbit-panel" data-kind={panel.kind}>
                        {strips.map((_, si) => (
                          <span key={si} className="orbit-strip">
                            <PanelFace panel={panel} />
                          </span>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="orbit-note orbit-note--left hidden xl:block">
            <span className="orbit-float liquid-glass glass-card flex h-full flex-col justify-between rounded-3xl p-6 text-left">
              <span className="relative flex size-8 items-center justify-center rounded-full border border-line">
                <span className="absolute inline-flex size-3 animate-ping rounded-full bg-status-available opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-status-available" />
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-base font-bold uppercase leading-tight tracking-tight text-ink">Available for work</span>
                <span className="font-mono text-xs text-ink-muted">{PROFILE.location}</span>
              </span>
            </span>
          </div>

          <div className="orbit-note orbit-note--right hidden xl:block">
            <span className="orbit-float liquid-glass glass-card flex h-full flex-col justify-between rounded-3xl p-6 text-left">
              <span className="flex">
                {PROJECTS.map((p) => (
                  <Image
                    key={p.slug}
                    src={p.image}
                    alt=""
                    width={64}
                    height={64}
                    className="-mr-2 size-8 rounded-full border-2 border-void object-cover"
                  />
                ))}
              </span>
              <span className="flex flex-col gap-2">
                <span className="text-base font-bold uppercase leading-tight tracking-tight text-ink">
                  {PROJECTS.length} projects live
                </span>
                <span className="font-mono text-xs text-ink-muted">{PROJECT_TITLES}</span>
              </span>
            </span>
          </div>

          <div className="orbit-badge hidden xl:block">
            <svg className="orbit-badge-ring" viewBox="0 0 90 90">
              <defs>
                <path id="orbit-badge-circle" d="M45 45m-36 0a36 36 0 1 1 72 0a36 36 0 1 1 -72 0" />
              </defs>
              <text className="orbit-badge-text fill-ink font-mono uppercase">
                <textPath href="#orbit-badge-circle" textLength="222">
                  {PROFILE.role} • open to remote •
                </textPath>
              </text>
            </svg>
            <svg className="orbit-star" viewBox="-15 -15 30 30">
              <path className="fill-signal" d="M0-15C1-4 3-1.6 13 0C3 1.6 1 4 0 15C-1 4-3 1.6-13 0C-3-1.6-1-4 0-15Z" />
            </svg>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-void to-transparent" aria-hidden="true" />
    </section>
  );
}
