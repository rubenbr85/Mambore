import { describe, expect, it } from "vitest";
import { EMPTY_FILTERS, buildHomeHref, hasActiveFilters, parseHomeFilters, toggleValue } from "@/lib/search-params";

describe("buildHomeHref", () => {
  it("whenBuild_givenNoFilters_thenRoot", () => {
    expect(buildHomeHref(EMPTY_FILTERS)).toBe("/");
  });

  it("whenBuild_givenAllFilters_thenQueryString", () => {
    expect(buildHomeHref({ q: " limón ", difficultyId: 2, maxTime: 30 })).toBe("/?q=lim%C3%B3n&difficultyId=2&maxTime=30");
  });

  it("whenBuild_givenBlankQuery_thenOmitsQ", () => {
    expect(buildHomeHref({ q: "   ", difficultyId: null, maxTime: 15 })).toBe("/?maxTime=15");
  });
});

describe("toggleValue", () => {
  it("whenToggle_givenSameValue_thenClears", () => {
    expect(toggleValue(2, 2)).toBeNull();
  });

  it("whenToggle_givenOtherValue_thenSelects", () => {
    expect(toggleValue(2, 3)).toBe(3);
  });

  it("whenToggle_givenNothingSelected_thenSelects", () => {
    expect(toggleValue(null, 1)).toBe(1);
  });
});

describe("parseHomeFilters", () => {
  it("whenParse_givenValidParams_thenFilters", () => {
    expect(parseHomeFilters({ q: " pollo ", difficultyId: "1", maxTime: "30" })).toEqual({
      q: "pollo",
      difficultyId: 1,
      maxTime: 30,
    });
  });

  it("whenParse_givenNothing_thenEmptyFilters", () => {
    expect(parseHomeFilters({})).toEqual(EMPTY_FILTERS);
  });

  it.each(["abc", "-1", "0", "2.5"])("whenParse_givenInvalidNumber%s_thenIgnored", (value) => {
    expect(parseHomeFilters({ difficultyId: value, maxTime: value })).toEqual(EMPTY_FILTERS);
  });

  it("whenParse_givenRepeatedParam_thenIgnored", () => {
    expect(parseHomeFilters({ q: ["a", "b"], difficultyId: ["1", "2"] })).toEqual(EMPTY_FILTERS);
  });

  it("whenParse_givenVeryLongQuery_thenTruncatedTo100", () => {
    expect(parseHomeFilters({ q: "x".repeat(150) }).q).toHaveLength(100);
  });
});

describe("hasActiveFilters", () => {
  it("whenCheck_givenEmpty_thenFalse", () => {
    expect(hasActiveFilters(EMPTY_FILTERS)).toBe(false);
  });

  it("whenCheck_givenAnyFilter_thenTrue", () => {
    expect(hasActiveFilters({ ...EMPTY_FILTERS, maxTime: 15 })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, q: "x" })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_FILTERS, difficultyId: 1 })).toBe(true);
  });
});
