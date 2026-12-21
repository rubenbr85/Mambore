import { describe, expect, it } from "vitest";
import { SWIPE_THRESHOLD_PX, detectSwipe } from "@/lib/swipe";

describe("detectSwipe", () => {
  it("whenDetect_givenLeftwardMoveOverThreshold_thenLeft", () => {
    expect(detectSwipe(-80, 10)).toBe("left");
  });

  it("whenDetect_givenRightwardMoveOverThreshold_thenRight", () => {
    expect(detectSwipe(80, -10)).toBe("right");
  });

  it("whenDetect_givenMoveExactlyAtThreshold_thenCounts", () => {
    expect(detectSwipe(-SWIPE_THRESHOLD_PX, 0)).toBe("left");
  });

  it("whenDetect_givenMoveBelowThreshold_thenNull", () => {
    expect(detectSwipe(-(SWIPE_THRESHOLD_PX - 1), 0)).toBeNull();
  });

  it("whenDetect_givenMostlyVerticalScroll_thenNull", () => {
    expect(detectSwipe(-80, 120)).toBeNull();
  });

  it("whenDetect_givenDiagonalEqualMovement_thenNull", () => {
    expect(detectSwipe(90, 90)).toBeNull();
  });

  it("whenDetect_givenCustomThreshold_thenUsesIt", () => {
    expect(detectSwipe(30, 0, 20)).toBe("right");
  });
});
