"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useMotionTier } from "@/hooks/useMotionTier";
import type { Project } from "@/content/site";
import { cn } from "@/lib/utils";
import { layoutFor, pose, restState, step, type Layout } from "./folio";

/**
 * The projects as prints in a frosted plastic folder, after the 21st.dev
 * "Frosted Folder Lookbook" (kedhareswer). The folder turns toward the
 * pointer as a sheen crosses it; opening it pulls the binder clip off, swings
 * the cover round its spine and slides the prints out over the table. It
 * opens by itself the first time it scrolls into view, and starts open for
 * static motion. Up to four projects are shown.
 */

const MAX_PRINTS = 4;
/** How much of the folder must be on screen before it opens by itself. */
const OPEN_ON_VIEW_RATIO = 0.5;
const OPEN_ON_VIEW_DELAY_MS = 350;

const px = (v: number) => v.toFixed(2) + "px";

type Live = {
  L: Layout | null;
  S: ReturnType<typeof restState>;
  open: boolean;
  raf: number;
  last: number;
  reduced: boolean;
  /** pointer target (mx, my), tilt (tx, ty) and their speeds, all -1 to 1 */
  mx: number;
  my: number;
  tx: number;
  ty: number;
  vx: number;
  vy: number;
  hover: number;
  lift: number;
  vl: number;
};

export function ProjectsFolder({ projects }: { projects: Project[] }) {
  const list = projects.slice(0, MAX_PRINTS);
  const n = list.length;
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { tier, isReady } = useMotionTier();
  const [open, setOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const faceRef = useRef<HTMLDivElement>(null);
  const pclipRef = useRef<SVGSVGElement>(null);
  const bclipRef = useRef<SVGSVGElement>(null);
  const hintRef = useRef<HTMLButtonElement>(null);
  const sheetRefs = useRef<(HTMLDivElement | null)[]>([]);
  const gradRef = useRef<SVGLinearGradientElement>(null);
  const lightRef = useRef<SVGFEDistantLightElement>(null);
  const glossRef = useRef<SVGRectElement>(null);
  /** set once the visitor opens or closes it themselves, so it never opens on its own after that */
  const touched = useRef(false);
  const m = useRef<Live>({
    L: null, S: restState(n, false), open: false, raf: 0, last: 0, reduced: false,
    mx: 0, my: 0, tx: 0, ty: 0, vx: 0, vy: 0, hover: 0, lift: 0, vl: 0,
  });

  /** Put every moving part where the springs say. */
  const paint = useCallback(() => {
    const s = m.current;
    const lay = s.L;
    const shell = shellRef.current;
    const cover = coverRef.current;
    if (!lay || !shell || !cover) return;
    const P = pose(lay, s.S, s.lift);
    const amp = 10 - 7.5 * (P.angle / 180);
    shell.style.transformOrigin = `${(lay.W / 2 - P.bx).toFixed(1)}px ${(lay.cy - P.by).toFixed(1)}px`;
    shell.style.transform = `translate3d(${px(P.bx)},${px(P.by)},0) rotateX(${(-s.ty * amp).toFixed(3)}deg) rotateY(${(s.tx * amp).toFixed(3)}deg)`;
    shell.style.setProperty("--folio-lx", (50 + s.tx * 40).toFixed(1) + "%");
    shell.style.setProperty("--folio-ly", (38 + s.ty * 34).toFixed(1) + "%");
    shell.style.setProperty("--folio-flash", P.flash.toFixed(3));
    cover.style.transform = `rotateY(${(-P.angle).toFixed(2)}deg)`;
    if (faceRef.current) faceRef.current.style.opacity = P.front ? "1" : "0";
    P.prints.forEach((q, i) => {
      const el = sheetRefs.current[i];
      if (!el) return;
      // inside the folder the prints sit deeper than the cover, so they slide a little against it as it tilts
      const deep = (1 - Math.max(0, Math.min(1, q.p))) * lay.fw * 0.007 * (1 + i * 0.2);
      el.style.transform = `translate3d(${px(q.x - lay.pw / 2 - P.bx - s.tx * deep)},${px(q.y - lay.ph / 2 - P.by - s.ty * deep)},0) rotate(${q.r.toFixed(3)}deg)`;
      el.style.zIndex = P.front ? "2" : "6";
    });
    // the clip lies on the table, not on the folder: take the folder's own travel back out
    const bc = bclipRef.current;
    if (bc) {
      bc.style.transform = `translate3d(${px(P.clip.x - lay.jaw.x - (P.bx - lay.closed.x))},${px(P.clip.y - lay.jaw.y)},0) rotate(${P.clip.r.toFixed(2)}deg)`;
    }
    // the metal follows the light
    gradRef.current?.setAttribute("gradientTransform", `rotate(${(18 + s.tx * 50 + s.ty * 24).toFixed(1)} .5 .5)`);
    lightRef.current?.setAttribute("azimuth", (235 + s.tx * 70).toFixed(1));
    glossRef.current?.setAttribute("x", (86 + s.tx * 9).toFixed(1));
  }, []);

  /** Size everything that depends on the stage. */
  const applyLayout = useCallback((lay: Layout) => {
    const root = rootRef.current;
    const shell = shellRef.current;
    if (!root || !shell) return;
    root.dataset.compact = lay.compact ? "true" : "false";
    root.style.setProperty("--folio-t", px(Math.max(11, Math.min(19, lay.fw * 0.031))));
    root.style.setProperty("--folio-s", px(Math.max(7, Math.min(10.5, lay.fw * 0.0165))));
    root.style.setProperty("--folio-c", px(Math.max(10, Math.min(16, lay.pw * 0.053))));
    root.style.setProperty("--folio-m", Math.max(6, Math.round(lay.pw * 0.045)) + "px");
    shell.style.width = px(lay.fw);
    shell.style.height = px(lay.fh);
    for (const el of sheetRefs.current) {
      if (!el) continue;
      el.style.width = px(lay.pw);
      el.style.height = px(lay.ph);
    }
    const pcH = lay.fh * 0.17;
    const pc = pclipRef.current;
    if (pc) {
      pc.style.width = px(pcH * (24 / 94));
      pc.style.height = px(pcH);
      pc.style.top = px(-pcH * 0.13);
    }
    const bc = bclipRef.current;
    if (bc) {
      bc.style.width = px(lay.bcW);
      bc.style.height = px(lay.bcW * (64 / 120));
      bc.style.marginLeft = px(lay.fw - lay.bcW * (104 / 120));
      bc.style.marginTop = px(lay.fh * 0.415 - lay.bcW * (32 / 120));
    }
    if (hintRef.current) hintRef.current.style.bottom = px(lay.vp);
    root.dataset.ready = "true";
  }, []);

  /** Run the springs until everything settles. */
  const kick = useCallback(() => {
    const s = m.current;
    if (s.raf) return;
    s.last = 0;
    const tick = () => {
      const now = performance.now();
      const dt = s.last ? Math.min(100, now - s.last) : 16;
      s.last = now;
      let still = true;
      if (s.reduced) {
        s.S = restState(s.S.prints.length, s.open);
        s.tx = s.ty = s.vx = s.vy = s.lift = s.vl = 0;
      } else {
        still = step(s.S, s.open, dt);
        // tilt and lift ride on springs too, so the folder has some weight when the pointer moves
        let left = dt / 1000;
        while (left > 1e-6) {
          const h = Math.min(left, 0.008);
          left -= h;
          s.vx += ((s.mx - s.tx) * 70 - s.vx * 11.5) * h;
          s.tx += s.vx * h;
          s.vy += ((s.my - s.ty) * 70 - s.vy * 11.5) * h;
          s.ty += s.vy * h;
          s.vl += ((s.hover - s.lift) * 150 - s.vl * 14) * h;
          s.lift += s.vl * h;
        }
        if (Math.abs(s.mx - s.tx) > 0.002 || Math.abs(s.my - s.ty) > 0.002 || Math.abs(s.vx) > 0.01 || Math.abs(s.vy) > 0.01) still = false;
        if (Math.abs(s.hover - s.lift) > 0.003 || Math.abs(s.vl) > 0.01) still = false;
      }
      paint();
      s.raf = still ? 0 : requestAnimationFrame(tick);
    };
    s.raf = requestAnimationFrame(tick);
  }, [paint]);

  const toggle = useCallback(
    (next?: boolean) => {
      const s = m.current;
      const to = next === undefined ? !s.open : next;
      if (to === s.open) return;
      s.open = to;
      if (to) s.hover = 0;
      setOpen(to);
      kick();
    },
    [kick]
  );

  const toggleByVisitor = useCallback(
    (next?: boolean) => {
      touched.current = true;
      toggle(next);
    },
    [toggle]
  );

  // Lay out on every resize.
  useEffect(() => {
    const el = rootRef.current;
    const live = m.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      if (r.width < 10 || r.height < 10) return;
      const lay = layoutFor(r.width, r.height, n);
      live.L = lay;
      if (live.S.prints.length !== n) live.S = restState(n, live.open);
      applyLayout(lay);
      paint();
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(live.raf);
      live.raf = 0;
    };
  }, [n, applyLayout, paint]);

  useLayoutEffect(() => {
    if (m.current.L) applyLayout(m.current.L);
    paint();
  }, [applyLayout, paint]);

  // Static motion: no springs, and the folder starts open so nothing waits behind a click.
  // Otherwise it opens by itself the first time it is well on screen.
  useEffect(() => {
    if (!isReady) return;
    m.current.reduced = tier === "static";
    if (tier === "static") {
      if (!touched.current) toggle(true);
      return;
    }
    const el = rootRef.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[entries.length - 1].isIntersecting || touched.current) return;
        io.disconnect();
        timer = window.setTimeout(() => {
          if (!touched.current) toggle(true);
        }, OPEN_ON_VIEW_DELAY_MS);
      },
      { threshold: OPEN_ON_VIEW_RATIO }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [isReady, tier, toggle]);

  // Escape closes it wherever the focus is.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggleByVisitor(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, toggleByVisitor]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = m.current;
    if (e.pointerType !== "mouse" || s.reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    s.mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    s.my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    kick();
  };
  const onPointerLeave = () => {
    const s = m.current;
    s.mx = s.my = 0;
    s.hover = 0;
    kick();
  };
  const onHover = (v: number) => (e: React.PointerEvent) => {
    const s = m.current;
    if (e.pointerType !== "mouse" || s.reduced) return;
    s.hover = s.open ? 0 : v;
    kick();
  };

  const printsId = `${uid}-prints`;

  return (
    <div
      ref={rootRef}
      className={cn("folio-root", open && "is-open")}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div className="folio-glow" aria-hidden="true" />
      <div className="folio-rig">
        <div
          ref={shellRef}
          id={printsId}
          className="folio-shell"
          onClick={() => toggleByVisitor()}
          onPointerEnter={onHover(1)}
          onPointerLeave={onHover(0)}
        >
          <div className="folio-back" aria-hidden="true" />
          <div className="folio-tab" aria-hidden="true" />
          <div className="folio-paper" aria-hidden="true" />
          <div className="folio-paper" aria-hidden="true" />
          <div className="folio-paper folio-paper--ruled" aria-hidden="true" />

          {list.map((project, i) => (
            <div
              key={project.slug}
              ref={(el) => {
                sheetRefs.current[i] = el;
              }}
              className="folio-sheet"
              aria-hidden={!open}
              inert={!open}
              onClick={(e) => {
                if (m.current.open) e.stopPropagation();
              }}
            >
              <article className="folio-print">
                <span className="folio-photo">
                  <Image
                    src={project.image}
                    alt={`${project.title} preview`}
                    fill
                    sizes="(max-width: 700px) 45vw, 340px"
                    className={project.imageFit === "contain" ? "object-contain" : "object-cover object-top"}
                    draggable={false}
                  />
                </span>
                <span className="folio-cap">
                  <span className="folio-cap-row">
                    <h3 className="folio-name">{project.title}</h3>
                    <span className="folio-code">
                      {String(i + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="folio-summary">{project.summary}</span>
                  <ul aria-label="Tech used" className="folio-tags">
                    {project.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <span className="folio-links">
                    <Link
                      href={`/projects/${project.slug}`}
                      aria-label={`${project.title} case study`}
                      className="folio-link folio-link--main"
                    >
                      Case study
                    </Link>
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="folio-link">
                      Live site
                    </a>
                    {project.repoUrl && (
                      <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className="folio-link">
                        Code
                      </a>
                    )}
                  </span>
                </span>
              </article>
            </div>
          ))}

          <div ref={coverRef} className="folio-cover" aria-hidden="true">
            <div className="folio-sheen" />
            <div ref={faceRef} className="folio-face">
              <div className="folio-head">
                <p className="folio-title">File 01</p>
                <p>Selected work</p>
                <p>{n} live projects</p>
              </div>
              <div className="folio-foot">
                <p>Built end to end</p>
                <svg className="folio-mark" viewBox="0 0 300 84">
                  <defs>
                    <linearGradient id={uid + "c"} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#ffffff" />
                      <stop offset=".42" stopColor="#a9c3ca" />
                      <stop offset=".56" stopColor="#f4fdff" />
                      <stop offset="1" stopColor="#7fa3ad" />
                    </linearGradient>
                    <filter id={uid + "f"} x="-8%" y="-30%" width="116%" height="160%" colorInterpolationFilters="sRGB">
                      <feTurbulence type="fractalNoise" baseFrequency="0.016 0.03" numOctaves="2" seed="4" result="n" />
                      <feDisplacementMap in="SourceGraphic" in2="n" scale="24" xChannelSelector="R" yChannelSelector="G" result="d" />
                      <feGaussianBlur in="d" stdDeviation="1.5" result="b" />
                      <feColorMatrix in="b" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 16 -6" result="goo" />
                      <feGaussianBlur in="goo" stdDeviation="1.6" result="h" />
                      <feSpecularLighting in="h" surfaceScale="4" specularConstant="1.25" specularExponent="18" lightingColor="#ffffff" result="s">
                        <feDistantLight ref={lightRef} azimuth="235" elevation="44" />
                      </feSpecularLighting>
                      <feComposite in="s" in2="goo" operator="in" result="sp" />
                      <feComposite in="goo" in2="sp" operator="arithmetic" k1="0" k2="0.78" k3="0.7" k4="0" />
                    </filter>
                  </defs>
                  <text
                    x="150"
                    y="60"
                    textAnchor="middle"
                    textLength="270"
                    lengthAdjust="spacingAndGlyphs"
                    fontFamily="'Arial Black','Helvetica Neue',Impact,system-ui,sans-serif"
                    fontWeight="900"
                    fontStyle="italic"
                    fontSize="60"
                    fill="none"
                    stroke={`url(#${uid}c)`}
                    strokeWidth="4.6"
                    strokeLinejoin="round"
                    filter={`url(#${uid}f)`}
                  >
                    Work
                  </text>
                </svg>
              </div>
              <svg ref={pclipRef} className="folio-pclip" viewBox="0 0 24 94">
                <defs>
                  <linearGradient ref={gradRef} id={uid + "p"} x1="0" y1="0" x2="1" y2="0" gradientTransform="rotate(18 .5 .5)">
                    <stop offset="0" stopColor="#8fa1a6" />
                    <stop offset=".3" stopColor="#f6fbfc" />
                    <stop offset=".5" stopColor="#7c8d92" />
                    <stop offset=".72" stopColor="#eef6f7" />
                    <stop offset="1" stopColor="#6d7d82" />
                  </linearGradient>
                </defs>
                <path
                  d="M9 26V72a4.5 4.5 0 0 0 9 0V12a8 8 0 0 0-16 0V80a10 10 0 0 0 20 0V30"
                  fill="none"
                  stroke={`url(#${uid}p)`}
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <div className="folio-spine" aria-hidden="true" />

          <svg ref={bclipRef} className="folio-bclip" viewBox="0 0 120 64" aria-hidden="true">
            <defs>
              <linearGradient id={uid + "w"} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f3f8f9" />
                <stop offset=".5" stopColor="#8b9a9f" />
                <stop offset="1" stopColor="#dfe9eb" />
              </linearGradient>
              <linearGradient id={uid + "b"} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2c3134" />
                <stop offset=".35" stopColor="#0c0e0f" />
                <stop offset="1" stopColor="#1b1f21" />
              </linearGradient>
              <linearGradient id={uid + "g"} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
                <stop offset=".5" stopColor="#ffffff" stopOpacity=".5" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <clipPath id={uid + "k"}>
                <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" />
              </clipPath>
            </defs>
            <path d="M80 15C60 19 46 27 31 23.5a9 9 0 1 0 0 17C46 37 60 45 80 49" fill="none" stroke={`url(#${uid}w)`} strokeWidth="2.6" strokeLinecap="round" />
            <path d="M76 5h30a5 5 0 0 1 5 5v44a5 5 0 0 1-5 5H76z" fill={`url(#${uid}b)`} />
            <g clipPath={`url(#${uid}k)`}>
              <rect ref={glossRef} x="86" y="5" width="9" height="54" fill={`url(#${uid}g)`} />
            </g>
            <path d="M76 5v54" stroke="#3b4246" strokeWidth="1.4" />
          </svg>
        </div>
      </div>

      <button
        ref={hintRef}
        type="button"
        className="folio-hint"
        aria-expanded={open}
        aria-controls={printsId}
        onClick={() => toggleByVisitor()}
      >
        <span className="folio-hint-dot" aria-hidden="true" />
        {open ? "Close file" : "Open file"}
      </button>
    </div>
  );
}

