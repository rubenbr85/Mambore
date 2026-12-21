import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/lib/http/errors";
import { RECIPE_ID } from "../../../test/factories";

const service = { listRecipes: vi.fn(), getRecipeById: vi.fn() };
const listDifficulties = vi.fn();
const cacheTag = vi.fn();

vi.mock("next/cache", () => ({ cacheTag: (...tags: string[]) => cacheTag(...tags), cacheLife: vi.fn() }));
vi.mock("@/services/recipe.service", () => service);
vi.mock("@/services/difficulty.service", () => ({ listDifficulties: () => listDifficulties() }));

const data = await import("@/lib/data/recipes");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getRecipe", () => {
  it("whenGet_givenExistingRecipe_thenReturnsItTaggedForInvalidation", async () => {
    // Given
    service.getRecipeById.mockResolvedValue({ id: RECIPE_ID });
    // When
    const recipe = await data.getRecipe(RECIPE_ID);
    // Then
    expect(recipe).toEqual({ id: RECIPE_ID });
    expect(cacheTag).toHaveBeenCalledWith("recipes", `recipe:${RECIPE_ID}`);
  });

  it("whenGet_givenMissingRecipe_thenNull", async () => {
    service.getRecipeById.mockRejectedValue(new NotFoundError());

    expect(await data.getRecipe(RECIPE_ID)).toBeNull();
  });

  it("whenGet_givenNonUuid_thenNullWithoutQuerying", async () => {
    expect(await data.getRecipe("no-es-uuid")).toBeNull();
    expect(service.getRecipeById).not.toHaveBeenCalled();
  });

  it("whenGet_givenUnexpectedError_thenPropagates", async () => {
    service.getRecipeById.mockRejectedValue(new Error("BD caída"));

    await expect(data.getRecipe(RECIPE_ID)).rejects.toThrow("BD caída");
  });
});

describe("getRecipeList / getDifficulties", () => {
  it("whenList_givenFilters_thenDelegatesWithRecipesTag", async () => {
    service.listRecipes.mockResolvedValue([]);

    await data.getRecipeList({ q: "pollo" });

    expect(service.listRecipes).toHaveBeenCalledWith({ q: "pollo" });
    expect(cacheTag).toHaveBeenCalledWith("recipes");
  });

  it("whenDifficulties_givenRows_thenReturnsThem", async () => {
    listDifficulties.mockResolvedValue([{ id: 1, code: "EASY", name: "Fácil" }]);

    expect(await data.getDifficulties()).toEqual([{ id: 1, code: "EASY", name: "Fácil" }]);
  });
});
