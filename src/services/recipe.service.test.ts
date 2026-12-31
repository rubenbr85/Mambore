import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/lib/http/errors";
import { OWN_IMAGE_URL, RECIPE_ID, STEP_ID, ingredientRow, recipeDetailRow, recipeListRow, recipeRequest, stepRequest, stepRow } from "../../test/factories";
import { createPrismaMock } from "../../test/prisma-mock";

const prisma = createPrismaMock();
const findRecipeIdsMatching = vi.fn();
const deleteRecipeImage = vi.fn();

vi.mock("@/lib/prisma", () => ({ prisma }));
vi.mock("@/services/image.service", () => ({ deleteRecipeImage: (url: string | null) => deleteRecipeImage(url) }));
vi.mock("@/services/recipe-search", () => ({
  findRecipeIdsMatching: (term: string) => findRecipeIdsMatching(term),
}));

const service = await import("@/services/recipe.service");

const LINKED_REQUEST = recipeRequest({ steps: [{ ...stepRequest(1), ingredientPositions: [1] }] });
const LINK = { stepId: STEP_ID, ingredientId: "ing-1" };

/** Receta tal y como se relee después de relacionar el paso con su ingrediente. */
function linkedDetailRow() {
  return recipeDetailRow({ steps: [stepRow(1, { ingredients: [{ ingredient: ingredientRow() }] })] });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listRecipes", () => {
  it("whenList_givenNoFilters_thenAllRecipesNewestFirstWithoutSearch", async () => {
    // Given
    prisma.recipe.findMany.mockResolvedValue([recipeListRow()]);
    // When
    const result = await service.listRecipes({ q: undefined });
    // Then
    expect(result).toEqual([expect.objectContaining({ id: RECIPE_ID, title: "Crema de calabaza" })]);
    expect(findRecipeIdsMatching).not.toHaveBeenCalled();
    expect(prisma.recipe.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { createdAt: "desc" } }),
    );
  });

  it("whenList_givenQuery_thenFiltersByMatchingIds", async () => {
    findRecipeIdsMatching.mockResolvedValue([RECIPE_ID]);
    prisma.recipe.findMany.mockResolvedValue([recipeListRow()]);

    await service.listRecipes({ q: "calabaza" });

    expect(findRecipeIdsMatching).toHaveBeenCalledWith("calabaza");
    const where = prisma.recipe.findMany.mock.calls[0][0].where;
    expect(where.id).toEqual({ in: [RECIPE_ID] });
  });

  it("whenList_givenQueryWithoutMatches_thenEmptyWithoutQueryingRecipes", async () => {
    findRecipeIdsMatching.mockResolvedValue([]);

    const result = await service.listRecipes({ q: "nada" });

    expect(result).toEqual([]);
    expect(prisma.recipe.findMany).not.toHaveBeenCalled();
  });

  it("whenList_givenListResult_thenDoesNotSelectIngredientsNorSteps", async () => {
    prisma.recipe.findMany.mockResolvedValue([]);

    await service.listRecipes({ q: undefined });

    const select = prisma.recipe.findMany.mock.calls[0][0].select;
    expect(select).not.toHaveProperty("ingredients");
    expect(select).not.toHaveProperty("steps");
  });
});

describe("buildListWhere", () => {
  it("whenBuild_givenAllFilters_thenCombinesThem", () => {
    const where = service.buildListWhere({ q: "x", difficultyId: 2, maxTime: 30 }, ["a"]);
    expect(where).toEqual({ id: { in: ["a"] }, difficultyId: 2, totalTimeMinutes: { lte: 30 } });
  });

  it("whenBuild_givenMaxTimeZero_thenKeepsZeroLimit", () => {
    expect(service.buildListWhere({ q: undefined, maxTime: 0 }, undefined).totalTimeMinutes).toEqual({ lte: 0 });
  });

  it("whenBuild_givenNoFilters_thenNoConditions", () => {
    expect(service.buildListWhere({ q: undefined }, undefined)).toEqual({
      id: undefined,
      difficultyId: undefined,
      totalTimeMinutes: undefined,
    });
  });
});

describe("getRecipeById", () => {
  it("whenGet_givenExistingRecipe_thenDetailWithOrderedChildren", async () => {
    prisma.recipe.findUnique.mockResolvedValue(recipeDetailRow());

    const result = await service.getRecipeById(RECIPE_ID);

    expect(result.id).toBe(RECIPE_ID);
    expect(result.steps).toHaveLength(1);
    const include = prisma.recipe.findUnique.mock.calls[0][0].include;
    expect(include.steps).toEqual({ orderBy: { stepNumber: "asc" }, include: service.stepInclude });
    expect(service.stepInclude.ingredients.orderBy).toEqual({ ingredient: { position: "asc" } });
    expect(include.ingredients).toEqual({ orderBy: { position: "asc" } });
  });

  it("whenGet_givenMissingRecipe_thenThrowsNotFound", async () => {
    prisma.recipe.findUnique.mockResolvedValue(null);

    await expect(service.getRecipeById(RECIPE_ID)).rejects.toBeInstanceOf(NotFoundError);
  });
});

describe("createRecipe", () => {
  it("whenCreate_givenRequest_thenCreatesRecipeWithNestedRowsRenumbered", async () => {
    // Given
    prisma.recipe.create.mockResolvedValue(recipeDetailRow());
    const request = recipeRequest({ steps: [stepRequest(5, "B"), stepRequest(2, "A")] });
    // When
    const result = await service.createRecipe(request);
    // Then
    expect(result.id).toBe(RECIPE_ID);
    const data = prisma.recipe.create.mock.calls[0][0].data;
    expect(data.title).toBe("Crema de calabaza");
    expect(data.ingredients.createMany.data).toEqual([
      { rawText: "500 g de calabaza", normalized: "calabaza", position: 1 },
    ]);
    expect(data.steps.createMany.data.map((s: { stepNumber: number }) => s.stepNumber)).toEqual([1, 2]);
  });

  it("whenCreate_givenStepWithIngredients_thenLinksThemAndReturnsThem", async () => {
    // Given
    prisma.recipe.create.mockResolvedValue(recipeDetailRow());
    prisma.recipe.findUniqueOrThrow.mockResolvedValue(linkedDetailRow());
    // When
    const result = await service.createRecipe(LINKED_REQUEST);
    // Then
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.stepIngredient.createMany).toHaveBeenCalledWith({ data: [LINK] });
    expect(result.steps[0].ingredients).toEqual([ingredientRow()]);
  });

  it("whenCreate_givenStepsWithoutIngredients_thenNoLinksNorReread", async () => {
    prisma.recipe.create.mockResolvedValue(recipeDetailRow());

    await service.createRecipe(recipeRequest());

    expect(prisma.stepIngredient.createMany).not.toHaveBeenCalled();
    expect(prisma.recipe.findUniqueOrThrow).not.toHaveBeenCalled();
  });

  it("whenCreate_givenDatabaseError_thenPropagates", async () => {
    prisma.recipe.create.mockRejectedValue(new Error("fk"));

    await expect(service.createRecipe(recipeRequest())).rejects.toThrow("fk");
  });
});

describe("updateRecipe", () => {
  it("whenUpdate_givenExistingRecipe_thenReplacesChildrenBeforeCreatingNewOnes", async () => {
    // Given
    prisma.recipe.findUnique.mockResolvedValue({ imageUrl: null });
    prisma.recipe.update.mockResolvedValue(recipeDetailRow());
    // When
    const result = await service.updateRecipe(RECIPE_ID, recipeRequest());
    // Then
    expect(result.id).toBe(RECIPE_ID);
    expect(prisma.$transaction).toHaveBeenCalledTimes(1);
    expect(prisma.ingredient.deleteMany).toHaveBeenCalledWith({ where: { recipeId: RECIPE_ID } });
    expect(prisma.step.deleteMany).toHaveBeenCalledWith({ where: { recipeId: RECIPE_ID } });
    const deleteOrder = prisma.step.deleteMany.mock.invocationCallOrder[0];
    expect(deleteOrder).toBeLessThan(prisma.recipe.update.mock.invocationCallOrder[0]);
  });

  it("whenUpdate_givenStepWithIngredients_thenLinksNewRowsAfterReplacing", async () => {
    // Given
    prisma.recipe.findUnique.mockResolvedValue({ imageUrl: null });
    prisma.recipe.update.mockResolvedValue(recipeDetailRow());
    prisma.recipe.findUniqueOrThrow.mockResolvedValue(linkedDetailRow());
    // When
    const result = await service.updateRecipe(RECIPE_ID, LINKED_REQUEST);
    // Then
    expect(prisma.stepIngredient.createMany).toHaveBeenCalledWith({ data: [LINK] });
    expect(prisma.recipe.update.mock.invocationCallOrder[0]).toBeLessThan(
      prisma.stepIngredient.createMany.mock.invocationCallOrder[0],
    );
    expect(result.steps[0].ingredients).toEqual([ingredientRow()]);
  });

  it("whenUpdate_givenMissingRecipe_thenThrowsNotFoundAndWritesNothing", async () => {
    prisma.recipe.findUnique.mockResolvedValue(null);

    await expect(service.updateRecipe(RECIPE_ID, LINKED_REQUEST)).rejects.toBeInstanceOf(NotFoundError);
    expect(prisma.stepIngredient.createMany).not.toHaveBeenCalled();
    expect(prisma.ingredient.deleteMany).not.toHaveBeenCalled();
    expect(prisma.step.deleteMany).not.toHaveBeenCalled();
    expect(prisma.recipe.update).not.toHaveBeenCalled();
  });

  it.each([null, "https://abc123.public.blob.vercel-storage.com/recipes/nueva.jpg"])(
    "whenUpdate_givenDifferentImage_thenDeletesPreviousOneAfterUpdating (%s)",
    async (imageUrl) => {
      prisma.recipe.findUnique.mockResolvedValue({ imageUrl: OWN_IMAGE_URL });
      prisma.recipe.update.mockResolvedValue(recipeDetailRow());

      await service.updateRecipe(RECIPE_ID, recipeRequest({ imageUrl }));

      expect(deleteRecipeImage).toHaveBeenCalledWith(OWN_IMAGE_URL);
      const updateOrder = prisma.recipe.update.mock.invocationCallOrder[0];
      expect(updateOrder).toBeLessThan(deleteRecipeImage.mock.invocationCallOrder[0]);
    },
  );

  it("whenUpdate_givenSameImage_thenKeepsIt", async () => {
    prisma.recipe.findUnique.mockResolvedValue({ imageUrl: OWN_IMAGE_URL });
    prisma.recipe.update.mockResolvedValue(recipeDetailRow());

    await service.updateRecipe(RECIPE_ID, recipeRequest({ imageUrl: OWN_IMAGE_URL }));

    expect(deleteRecipeImage).not.toHaveBeenCalled();
  });

  it("whenUpdate_givenTransactionFailure_thenKeepsPreviousImage", async () => {
    prisma.recipe.findUnique.mockResolvedValue({ imageUrl: OWN_IMAGE_URL });
    prisma.recipe.update.mockRejectedValueOnce(new Error("fk"));

    await expect(service.updateRecipe(RECIPE_ID, recipeRequest())).rejects.toThrow("fk");
    expect(deleteRecipeImage).not.toHaveBeenCalled();
  });
});

describe("deleteRecipe", () => {
  it("whenDelete_givenRecipeWithImage_thenDeletesImage", async () => {
    prisma.recipe.findUnique.mockResolvedValue({ imageUrl: OWN_IMAGE_URL });
    prisma.recipe.deleteMany.mockResolvedValue({ count: 1 });

    await service.deleteRecipe(RECIPE_ID);

    expect(deleteRecipeImage).toHaveBeenCalledWith(OWN_IMAGE_URL);
  });

  it("whenDelete_givenExistingRecipe_thenDeletesById", async () => {
    prisma.recipe.deleteMany.mockResolvedValue({ count: 1 });

    await service.deleteRecipe(RECIPE_ID);

    expect(prisma.recipe.deleteMany).toHaveBeenCalledWith({ where: { id: RECIPE_ID } });
  });

  it("whenDelete_givenMissingRecipe_thenThrowsNotFound", async () => {
    prisma.recipe.findUnique.mockResolvedValue(null);
    prisma.recipe.deleteMany.mockResolvedValue({ count: 0 });

    await expect(service.deleteRecipe(RECIPE_ID)).rejects.toBeInstanceOf(NotFoundError);
    expect(deleteRecipeImage).not.toHaveBeenCalled();
  });
});
