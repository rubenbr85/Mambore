import { describe, expect, it } from "vitest";
import {
  buildIngredientRows,
  buildStepIngredientRows,
  buildStepRows,
  toDifficultyDto,
  toRecipeDetail,
  toRecipeListItem,
  toStepDto,
} from "@/services/recipe.mapper";
import { RECIPE_ID, STEP_ID, ingredientRow, recipeDetailRow, recipeListRow, stepRequest, stepRow } from "../../test/factories";

describe("toRecipeListItem", () => {
  it("whenMap_givenListRow_thenReturnsListFieldsOnly", () => {
    const result = toRecipeListItem(recipeListRow());

    expect(result).toEqual({
      id: RECIPE_ID,
      title: "Crema de calabaza",
      imageUrl: "https://img.example.com/crema.jpg",
      difficulty: { id: 1, code: "EASY", name: "Fácil" },
      totalTimeMinutes: 30,
    });
  });

  it("whenMap_givenRowWithoutImage_thenImageUrlNull", () => {
    expect(toRecipeListItem(recipeListRow({ imageUrl: null })).imageUrl).toBeNull();
  });
});

describe("toRecipeDetail", () => {
  it("whenMap_givenDetailRow_thenDatesAsIsoAndNestedListsMapped", () => {
    // Given
    const row = recipeDetailRow();
    // When
    const result = toRecipeDetail(row);
    // Then
    expect(result.createdAt).toBe("2026-12-01T10:00:00.000Z");
    expect(result.updatedAt).toBe("2026-12-02T10:00:00.000Z");
    expect(result.ingredients).toEqual([
      { id: "ing-1", rawText: "500 g de calabaza", normalized: "calabaza", position: 1 },
    ]);
    expect(result.steps).toHaveLength(1);
    expect(result.steps[0]).not.toHaveProperty("recipeId");
  });

  it("whenMap_givenRecipeWithoutIngredientsNorSteps_thenEmptyLists", () => {
    const result = toRecipeDetail(recipeDetailRow({ ingredients: [], steps: [] }));
    expect(result.ingredients).toEqual([]);
    expect(result.steps).toEqual([]);
  });
});

describe("toStepDto", () => {
  it("whenMap_givenStepRow_thenIncludesMachineConfigWithoutRecipeId", () => {
    expect(toStepDto(stepRow(2))).toEqual({
      id: STEP_ID,
      stepNumber: 2,
      description: "Paso 2",
      jar: "Jarra principal",
      blade: "Cuchilla picadora",
      speed: 5,
      temperature: 100,
      power: 8,
      timeSeconds: 300,
      ingredients: [],
    });
  });

  it("whenMap_givenLinkedIngredients_thenFlattenedInOrder", () => {
    const row = stepRow(1, { ingredients: [{ ingredient: ingredientRow(1, "1 cebolla") }, { ingredient: ingredientRow(2, "sal") }] });

    expect(toStepDto(row).ingredients).toEqual([ingredientRow(1, "1 cebolla"), ingredientRow(2, "sal")]);
  });
});

describe("toDifficultyDto", () => {
  it("whenMap_givenRow_thenIdCodeAndName", () => {
    expect(toDifficultyDto({ id: 3, code: "HARD", name: "Difícil" })).toEqual({
      id: 3,
      code: "HARD",
      name: "Difícil",
    });
  });
});

describe("buildIngredientRows", () => {
  it("whenBuild_givenIngredients_thenPositionFollowsArrayOrder", () => {
    const rows = buildIngredientRows([
      { rawText: "sal", normalized: null },
      { rawText: "2 huevos", normalized: "huevo" },
    ]);

    expect(rows).toEqual([
      { rawText: "sal", normalized: null, position: 1 },
      { rawText: "2 huevos", normalized: "huevo", position: 2 },
    ]);
  });

  it("whenBuild_givenEmptyList_thenEmptyRows", () => {
    expect(buildIngredientRows([])).toEqual([]);
  });
});

describe("buildStepRows", () => {
  it("whenBuild_givenUnorderedStepsWithGaps_thenSortedAndRenumberedFromOne", () => {
    // Given
    const steps = [stepRequest(10, "C"), stepRequest(2, "A"), stepRequest(5, "B")];
    // When
    const rows = buildStepRows(steps);
    // Then
    expect(rows.map((row) => [row.stepNumber, row.description])).toEqual([
      [1, "A"],
      [2, "B"],
      [3, "C"],
    ]);
  });

  it("whenBuild_givenIngredientPositions_thenNotInStepRow", () => {
    const rows = buildStepRows([{ ...stepRequest(1), ingredientPositions: [1] }]);

    expect(rows[0]).not.toHaveProperty("ingredientPositions");
  });

  it("whenBuild_givenSteps_thenDoesNotMutateInput", () => {
    const steps = [stepRequest(2), stepRequest(1)];

    buildStepRows(steps);

    expect(steps.map((step) => step.stepNumber)).toEqual([2, 1]);
  });

  it("whenBuild_givenEmptyList_thenEmptyRows", () => {
    expect(buildStepRows([])).toEqual([]);
  });
});

describe("buildStepIngredientRows", () => {
  const SAVED = {
    ingredients: [{ id: "i2", position: 2 }, { id: "i1", position: 1 }],
    steps: [{ id: "s1", stepNumber: 1 }, { id: "s2", stepNumber: 2 }],
  };

  it("whenBuild_givenUnorderedStepsWithGaps_thenLinksRenumberedSteps", () => {
    // Given
    const steps = [
      { ...stepRequest(9), ingredientPositions: [2] },
      { ...stepRequest(4), ingredientPositions: [1, 2] },
    ];
    // When
    const rows = buildStepIngredientRows(steps, SAVED);
    // Then
    expect(rows).toEqual([
      { stepId: "s1", ingredientId: "i1" },
      { stepId: "s1", ingredientId: "i2" },
      { stepId: "s2", ingredientId: "i2" },
    ]);
  });

  it("whenBuild_givenStepsWithoutIngredients_thenEmptyRows", () => {
    expect(buildStepIngredientRows([stepRequest(1)], SAVED)).toEqual([]);
  });

  it("whenBuild_givenPositionNotSaved_thenThrows", () => {
    const steps = [{ ...stepRequest(1), ingredientPositions: [7] }];

    expect(() => buildStepIngredientRows(steps, SAVED)).toThrow("No se puede relacionar");
  });
});
