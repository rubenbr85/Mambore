import { describe, expect, it } from "vitest";
import { formatDuration, formatMinutes, formatTemperature } from "@/lib/format";

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [5, "0:05"],
    [90, "1:30"],
    [600, "10:00"],
    [3599, "59:59"],
    [3600, "1:00:00"],
    [3725, "1:02:05"],
  ])("whenFormat_given%sSeconds_then%s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });

  it("whenFormat_givenFractionalSeconds_thenTruncates", () => {
    expect(formatDuration(61.9)).toBe("1:01");
  });

  it("whenFormat_givenNullOrUndefined_thenNull", () => {
    expect(formatDuration(null)).toBeNull();
    expect(formatDuration(undefined)).toBeNull();
  });

  it("whenFormat_givenNegative_thenNull", () => {
    expect(formatDuration(-1)).toBeNull();
  });
});

describe("formatMinutes", () => {
  it.each([
    [0, "0 min"],
    [45, "45 min"],
    [60, "1 h"],
    [75, "1 h 15 min"],
    [120, "2 h"],
  ])("whenFormat_given%sMinutes_then%s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });

  it("whenFormat_givenNegative_thenZero", () => {
    expect(formatMinutes(-5)).toBe("0 min");
  });
});

describe("formatTemperature", () => {
  it("whenFormat_givenValue_thenCelsius", () => {
    expect(formatTemperature(100)).toBe("100 °C");
  });

  it("whenFormat_givenZero_thenZeroCelsius", () => {
    expect(formatTemperature(0)).toBe("0 °C");
  });

  it("whenFormat_givenNull_thenNull", () => {
    expect(formatTemperature(null)).toBeNull();
    expect(formatTemperature(undefined)).toBeNull();
  });
});
