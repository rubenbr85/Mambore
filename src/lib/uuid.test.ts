import { describe, expect, it } from "vitest";
import { isUuid } from "@/lib/uuid";

describe("isUuid", () => {
  it("whenCheck_givenLowercaseUuid_thenTrue", () => {
    expect(isUuid("11111111-1111-4111-8111-111111111111")).toBe(true);
  });

  it("whenCheck_givenUppercaseUuid_thenTrue", () => {
    expect(isUuid("ABCDEF12-1111-4111-8111-111111111111")).toBe(true);
  });

  it.each(["", "abc", "11111111111141118111111111111111", "11111111-1111-4111-8111-11111111111g"])(
    "whenCheck_givenInvalid%s_thenFalse",
    (value) => {
      expect(isUuid(value)).toBe(false);
    },
  );
});
