import { describe, expect, it } from "vitest";
import { isModifiedWheelZoom, modelScale, wheelZoomFactor } from "@/lib/model-viewer";

describe("model viewer", () => {
  it("keeps source bounds unchanged across repeated responsive fits", () => {
    const bounds = { x: 2, y: 4, z: 0.5 };
    const original = modelScale(bounds, 750 / 344);
    modelScale(bounds, 750 / 380);
    expect(modelScale(bounds, 750 / 344)).toBe(original);
    expect(original).toBe(0.9);
    expect(bounds).toEqual({ x: 2, y: 4, z: 0.5 });
  });

  it("zooms in for upward scrolling and out for downward scrolling", () => {
    expect(wheelZoomFactor(-100, 0)).toBeGreaterThan(1);
    expect(wheelZoomFactor(100, 0)).toBeLessThan(1);
  });

  it("normalizes wheel units and makes small trackpad events proportional", () => {
    expect(wheelZoomFactor(1, 1)).toBe(wheelZoomFactor(16, 0));
    expect(wheelZoomFactor(1, 2)).toBe(wheelZoomFactor(100, 0));
    expect(wheelZoomFactor(-1, 0) ** 100).toBeCloseTo(wheelZoomFactor(-100, 0), 10);
  });

  it("reserves wheel zoom for Ctrl or Cmd and leaves normal scrolling to the page", () => {
    expect(isModifiedWheelZoom(false, false)).toBe(false);
    expect(isModifiedWheelZoom(true, false)).toBe(true);
    expect(isModifiedWheelZoom(false, true)).toBe(true);
  });
});
