import { describe, expect, it } from "vitest";
import { fitWithin } from "@/lib/resize-image";

describe("fitWithin", () => {
  it("whenFit_givenLandscape_thenLimitsWidth", () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 });
  });

  it("whenFit_givenPortrait_thenLimitsHeight", () => {
    expect(fitWithin(3000, 4000, 1600)).toEqual({ width: 1200, height: 1600 });
  });

  it("whenFit_givenSquare_thenBothAtMax", () => {
    expect(fitWithin(2000, 2000, 1600)).toEqual({ width: 1600, height: 1600 });
  });

  it("whenFit_givenSmallImage_thenNotEnlarged", () => {
    expect(fitWithin(800, 600, 1600)).toEqual({ width: 800, height: 600 });
  });

  it("whenFit_givenExtremeRatio_thenAtLeastOnePixel", () => {
    expect(fitWithin(10000, 1, 1600)).toEqual({ width: 1600, height: 1 });
  });
});
