import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (tag: string, profile: unknown) => revalidateTag(tag, profile) }));

const { invalidateRecipe } = await import("@/lib/data/invalidate");
const { RECIPES_TAG, recipeTag } = await import("@/lib/data/tags");

beforeEach(() => {
  revalidateTag.mockReset();
});

describe("invalidateRecipe", () => {
  it("whenInvalidate_givenId_thenListAndDetailExpireImmediately", () => {
    invalidateRecipe("r1");

    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(revalidateTag).toHaveBeenCalledWith("recipes", { expire: 0 });
    expect(revalidateTag).toHaveBeenCalledWith("recipe:r1", { expire: 0 });
  });

  it("whenInvalidate_givenNoId_thenOnlyList", () => {
    invalidateRecipe();

    expect(revalidateTag).toHaveBeenCalledTimes(1);
    expect(revalidateTag).toHaveBeenCalledWith("recipes", { expire: 0 });
  });
});

describe("tags", () => {
  it("whenTag_givenId_thenPrefixed", () => {
    expect(RECIPES_TAG).toBe("recipes");
    expect(recipeTag("abc")).toBe("recipe:abc");
  });
});
