import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { mockMatchMedia, mockWebGL } from "@/test/media";

const cobe = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("cobe", () => ({ default: cobe.create }));
vi.mock("@/hooks/useMotionTier", () => ({
  useMotionTier: () => ({ tier: "full", isReady: true }),
}));

import { Globe } from "@/components/about/Globe";

describe("Globe", () => {
  beforeEach(() => {
    mockMatchMedia();
    cobe.create.mockReset();
    cobe.create.mockReturnValue({ destroy: vi.fn() });
  });
  afterEach(() => vi.restoreAllMocks());

  it("draws the globe when WebGL is available", () => {
    mockWebGL("webgl1");
    render(<Globe />);
    expect(cobe.create).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("globe-fallback")).not.toBeInTheDocument();
  });

  it("shows a still fallback and never starts cobe without WebGL", () => {
    mockWebGL(false);
    render(<Globe />);
    expect(cobe.create).not.toHaveBeenCalled();
    expect(screen.getByTestId("globe-fallback")).toBeInTheDocument();
  });

  it("shows the fallback instead of crashing if cobe fails to start", () => {
    mockWebGL("webgl1");
    cobe.create.mockImplementation(() => {
      throw new TypeError("Cannot read properties of null (reading 'createTexture')");
    });
    render(<Globe />);
    expect(screen.getByTestId("globe-fallback")).toBeInTheDocument();
  });
});
