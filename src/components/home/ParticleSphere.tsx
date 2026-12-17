"use client";

import React, { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { fibonacciSphere } from "@/lib/sphere";

type Tier = "full" | "lite";

const COUNT: Record<Tier, number> = { full: 4000, lite: 1200 };
const DPR: Record<Tier, [number, number]> = { full: [1, 2], lite: [1, 1.5] };
const RADIUS = 2.2;
const ASSEMBLE_SECONDS = 0.9; // matches --dur-slow

/** Read a colour token from the page so the sphere uses the same palette as the CSS. */
function tokenColor(name: string, fallback: string) {
  if (typeof window === "undefined") return new THREE.Color(fallback);
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new THREE.Color(value || fallback);
}

/** A soft round sprite so points render as glowing dots, not squares. */
function makeDotTexture() {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.4, "rgba(255,255,255,0.6)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

function Points({ tier }: { tier: Tier }) {
  const ref = useRef<THREE.Points>(null);
  const count = COUNT[tier];

  const { target, start, colors, texture } = useMemo(() => {
    const target = fibonacciSphere(count, RADIUS);
    const start = new Float32Array(count * 3);
    for (let i = 0; i < start.length; i++) start[i] = (Math.random() - 0.5) * 14;
    const signal = tokenColor("--c-signal", "#22d3ee");
    const pulse = tokenColor("--c-pulse", "#8b5cf6");
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const t = (target[i * 3 + 1] / RADIUS + 1) / 2; // bottom → top
      c.copy(pulse).lerp(signal, t);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { target, start, colors, texture: makeDotTexture() };
  }, [count]);

  const positions = useMemo(() => start.slice(), [start]);
  const elapsed = useRef(0);

  useFrame((state, delta) => {
    const points = ref.current;
    if (!points) return;
    elapsed.current += delta;

    // Assemble from scattered points into the sphere.
    const k = easeOutExpo(Math.min(elapsed.current / ASSEMBLE_SECONDS, 1));
    if (k < 1 || elapsed.current - delta < ASSEMBLE_SECONDS) {
      const attr = points.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < positions.length; i++) {
        positions[i] = start[i] + (target[i] - start[i]) * k;
      }
      attr.needsUpdate = true;
    }

    // Slow spin, and lean toward the pointer.
    points.rotation.y += delta * 0.08;
    points.rotation.x = THREE.MathUtils.lerp(points.rotation.x, state.pointer.y * 0.25, 0.05);
    points.rotation.z = THREE.MathUtils.lerp(points.rotation.z, -state.pointer.x * 0.15, 0.05);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={tier === "full" ? 0.05 : 0.07}
        map={texture}
        vertexColors
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** The hero's 3D particle sphere. Loaded on the client only (WebGL). */
export default function ParticleSphere({ tier }: { tier: Tier }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 50 }}
      dpr={DPR[tier]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Points tier={tier} />
    </Canvas>
  );
}
