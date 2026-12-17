import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import React from "react";
import { useMotionTier } from "@/hooks/useMotionTier";
import { useIntroOnce } from "@/hooks/useIntroOnce";
import {
  mockMatchMedia,
  mockWebGL,
  REDUCED_MOTION,
  SMALL_SCREEN,
} from "@/test/media";

describe("useMotionTier", () => {
  beforeEach(() => {
    mockWebGL(true);
    Object.defineProperty(navigator, "hardwareConcurrency", {
      value: 8,
      configurable: true,
    });
  });
  afterEach(() => vi.restoreAllMocks());

  it("returns the safe default on the first (server) render", () => {
    mockMatchMedia();
    let seen: unknown;
    function Probe() {
      seen = useMotionTier();
      return null;
    }
    renderToString(<Probe />);
    expect(seen).toEqual({ tier: "static", isReady: false });
  });

  it("is static when the visitor prefers reduced motion", () => {
    mockMatchMedia([REDUCED_MOTION]);
    const { result } = renderHook(() => useMotionTier());
    expect(result.current).toEqual({ tier: "static", isReady: true });
  });

  it("is static when WebGL is unavailable", () => {
    mockMatchMedia();
    vi.restoreAllMocks();
    mockWebGL(false);
    const { result } = renderHook(() => useMotionTier());
    expect(result.current.tier).toBe("static");
  });

  it("is static on a WebGL1-only device, since three.js needs WebGL2", () => {
    mockMatchMedia();
    vi.restoreAllMocks();
    mockWebGL("webgl1");
    const { result } = renderHook(() => useMotionTier());
    expect(result.current.tier).toBe("static");
  });

  it("releases the context it opened to probe WebGL", () => {
    mockMatchMedia();
    vi.restoreAllMocks();
    const { loseContext } = mockWebGL(true);
    renderHook(() => useMotionTier());
    expect(loseContext).toHaveBeenCalled();
  });

  it("is lite on a small screen", () => {
    mockMatchMedia([SMALL_SCREEN]);
    const { result } = renderHook(() => useMotionTier());
    expect(result.current.tier).toBe("lite");
  });

  it("is lite on a device with four or fewer cores", () => {
    mockMatchMedia();
    Object.defineProperty(navigator, "hardwareConcurrency", {
      value: 4,
      configurable: true,
    });
    const { result } = renderHook(() => useMotionTier());
    expect(result.current.tier).toBe("lite");
  });

  it("is full on a capable large screen", () => {
    mockMatchMedia();
    const { result } = renderHook(() => useMotionTier());
    expect(result.current).toEqual({ tier: "full", isReady: true });
  });

  it("drops to static when reduced motion is switched on later", () => {
    const fire = mockMatchMedia();
    const { result } = renderHook(() => useMotionTier());
    expect(result.current.tier).toBe("full");
    act(() => fire(REDUCED_MOTION, true));
    expect(result.current.tier).toBe("static");
  });
});

describe("useIntroOnce", () => {
  it("shows the intro on a first visit with full motion", () => {
    const { result } = renderHook(() => useIntroOnce("full", true));
    expect(result.current.isShowing).toBe(true);
  });

  it("never shows the intro for static motion", () => {
    const { result } = renderHook(() => useIntroOnce("static", true));
    expect(result.current.isShowing).toBe(false);
  });

  it("does not show before the motion tier is known", () => {
    const { result } = renderHook(() => useIntroOnce("full", false));
    expect(result.current.isShowing).toBe(false);
  });

  it("does not show again once seen this session", () => {
    window.sessionStorage.setItem("intro-seen", "1");
    const { result } = renderHook(() => useIntroOnce("full", true));
    expect(result.current.isShowing).toBe(false);
  });

  it("hides and remembers the intro after dismiss", () => {
    const { result } = renderHook(() => useIntroOnce("lite", true));
    act(() => result.current.dismiss());
    expect(result.current.isShowing).toBe(false);
    expect(window.sessionStorage.getItem("intro-seen")).toBe("1");
  });
});
