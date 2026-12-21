import { describe, expect, it } from "vitest";
import { resolveInsertPosition, resolveMovePosition } from "@/services/step-ordering";

describe("resolveInsertPosition", () => {
  it("whenResolve_givenNoRequestedNumber_thenAppendsAtEnd", () => {
    expect(resolveInsertPosition(undefined, 3)).toBe(4);
  });

  it("whenResolve_givenEmptyRecipe_thenFirstPosition", () => {
    expect(resolveInsertPosition(undefined, 0)).toBe(1);
  });

  it("whenResolve_givenOccupiedPosition_thenKeepsRequested", () => {
    expect(resolveInsertPosition(2, 3)).toBe(2);
  });

  it("whenResolve_givenPositionRightAfterLast_thenKeepsRequested", () => {
    expect(resolveInsertPosition(4, 3)).toBe(4);
  });

  it("whenResolve_givenPositionBeyondEnd_thenAppendsAtEnd", () => {
    expect(resolveInsertPosition(10, 3)).toBe(4);
  });

  it("whenResolve_givenPositionBelowOne_thenFirstPosition", () => {
    expect(resolveInsertPosition(0, 3)).toBe(1);
  });
});

describe("resolveMovePosition", () => {
  it("whenResolve_givenPositionInRange_thenKeepsRequested", () => {
    expect(resolveMovePosition(2, 3)).toBe(2);
  });

  it("whenResolve_givenPositionBeyondLast_thenLastPosition", () => {
    expect(resolveMovePosition(9, 3)).toBe(3);
  });

  it("whenResolve_givenPositionBelowOne_thenFirstPosition", () => {
    expect(resolveMovePosition(0, 3)).toBe(1);
  });

  it("whenResolve_givenSingleStep_thenAlwaysOne", () => {
    expect(resolveMovePosition(5, 1)).toBe(1);
  });
});
