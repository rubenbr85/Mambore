import { describe, expect, it } from "vitest";
import { normalizeEmail, parseEmailList } from "@/lib/auth/email";

describe("normalizeEmail", () => {
  it("whenNormalize_givenMixedCaseAndSpaces_thenTrimmedLowercase", () => {
    // Given
    const email = "  Ana.Garcia@Gmail.COM ";
    // When
    const result = normalizeEmail(email);
    // Then
    expect(result).toBe("ana.garcia@gmail.com");
  });

  it("whenNormalize_givenNull_thenNull", () => {
    expect(normalizeEmail(null)).toBeNull();
  });

  it("whenNormalize_givenUndefined_thenNull", () => {
    expect(normalizeEmail(undefined)).toBeNull();
  });

  it("whenNormalize_givenEmptyString_thenNull", () => {
    expect(normalizeEmail("")).toBeNull();
  });

  it("whenNormalize_givenOnlySpaces_thenNull", () => {
    expect(normalizeEmail("   ")).toBeNull();
  });
});

describe("parseEmailList", () => {
  it("whenParse_givenCommaSeparatedList_thenNormalizedEmails", () => {
    // Given
    const raw = "a@x.com, B@X.com";
    // When
    const result = parseEmailList(raw);
    // Then
    expect(result).toEqual(["a@x.com", "b@x.com"]);
  });

  it("whenParse_givenDuplicatesWithDifferentCase_thenDeduplicated", () => {
    expect(parseEmailList("a@x.com,A@X.COM, a@x.com ")).toEqual(["a@x.com"]);
  });

  it("whenParse_givenEmptyItemsAndTrailingComma_thenEmptyItemsIgnored", () => {
    expect(parseEmailList("a@x.com,, ,")).toEqual(["a@x.com"]);
  });

  it("whenParse_givenSingleEmail_thenOneItem", () => {
    expect(parseEmailList("solo@x.com")).toEqual(["solo@x.com"]);
  });

  it("whenParse_givenNullOrEmpty_thenEmptyList", () => {
    expect(parseEmailList(null)).toEqual([]);
    expect(parseEmailList(undefined)).toEqual([]);
    expect(parseEmailList("")).toEqual([]);
  });
});
