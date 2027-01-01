import { describe, expect, it } from "vitest";
import { recipeFiltersSchema, recipeSchema } from "@/lib/validation/recipe.schema";

function validRecipe(overrides: Record<string, unknown> = {}) {
  return {
    title: "  Crema de calabaza ",
    description: "Suave",
    difficultyId: 1,
    totalTimeMinutes: 30,
    ingredients: [{ rawText: "500 g de calabaza" }],
    steps: [{ stepNumber: 1, description: "Trocear" }],
    ...overrides,
  };
}

describe("recipeSchema", () => {
  it("whenParse_givenValidRecipe_thenTrimsAndFillsDefaults", () => {
    // Given
    const input = validRecipe();
    // When
    const result = recipeSchema.parse(input);
    // Then
    expect(result.title).toBe("Crema de calabaza");
    expect(result.imageUrl).toBeNull();
    expect(result.referenceUrl).toBeNull();
    expect(result.ingredients).toEqual([{ rawText: "500 g de calabaza", normalized: null }]);
    expect(result.steps[0].speed).toBeNull();
  });

  it("whenParse_givenNoIngredientsNorSteps_thenEmptyLists", () => {
    const result = recipeSchema.parse(validRecipe({ ingredients: undefined, steps: undefined }));
    expect(result.ingredients).toEqual([]);
    expect(result.steps).toEqual([]);
  });

  it("whenParse_givenMissingDescription_thenEmptyString", () => {
    expect(recipeSchema.parse(validRecipe({ description: undefined })).description).toBe("");
  });

  it("whenParse_givenBlankTitle_thenRejected", () => {
    expect(recipeSchema.safeParse(validRecipe({ title: "  " })).success).toBe(false);
  });

  it("whenParse_givenInvalidImageUrl_thenRejected", () => {
    expect(recipeSchema.safeParse(validRecipe({ imageUrl: "no-es-url" })).success).toBe(false);
  });

  it("whenParse_givenValidImageUrl_thenKept", () => {
    const result = recipeSchema.parse(validRecipe({ imageUrl: "https://img.example.com/a.jpg" }));
    expect(result.imageUrl).toBe("https://img.example.com/a.jpg");
  });

  it("whenParse_givenEmptyImageUrl_thenNull", () => {
    expect(recipeSchema.parse(validRecipe({ imageUrl: "" })).imageUrl).toBeNull();
  });

  it("whenParse_givenNegativeTotalTime_thenRejected", () => {
    expect(recipeSchema.safeParse(validRecipe({ totalTimeMinutes: -1 })).success).toBe(false);
  });

  it("whenParse_givenTotalTimeZero_thenAccepted", () => {
    expect(recipeSchema.safeParse(validRecipe({ totalTimeMinutes: 0 })).success).toBe(true);
  });

  it("whenParse_givenDifficultyIdZero_thenRejected", () => {
    expect(recipeSchema.safeParse(validRecipe({ difficultyId: 0 })).success).toBe(false);
  });

  it("whenParse_givenDuplicatedStepNumbers_thenRejected", () => {
    const steps = [
      { stepNumber: 1, description: "A" },
      { stepNumber: 1, description: "B" },
    ];
    expect(recipeSchema.safeParse(validRecipe({ steps })).success).toBe(false);
  });

  it("whenParse_givenBlankIngredient_thenRejected", () => {
    expect(recipeSchema.safeParse(validRecipe({ ingredients: [{ rawText: " " }] })).success).toBe(false);
  });

  it("whenParse_givenInvalidStep_thenRejected", () => {
    const steps = [{ stepNumber: 1, description: "A", speed: 20 }];
    expect(recipeSchema.safeParse(validRecipe({ steps })).success).toBe(false);
  });
});

describe("recipeSchema step ingredients", () => {
  const TWO_INGREDIENTS = [{ rawText: "1 cebolla" }, { rawText: "30 ml de aceite" }];

  function recipeWithPositions(ingredients: unknown[], ingredientPositions: number[]) {
    return validRecipe({ ingredients, steps: [{ stepNumber: 1, description: "Sofreír", ingredientPositions }] });
  }

  it("whenParse_givenPositionsUpToLastIngredient_thenKept", () => {
    const result = recipeSchema.parse(recipeWithPositions(TWO_INGREDIENTS, [1, 2]));
    expect(result.steps[0].ingredientPositions).toEqual([1, 2]);
  });

  it("whenParse_givenPositionBeyondLastIngredient_thenErrorOnSteps", () => {
    const result = recipeSchema.safeParse(recipeWithPositions(TWO_INGREDIENTS, [3]));
    expect(result.error?.issues).toEqual([
      expect.objectContaining({ path: ["steps"], message: "Hay pasos con ingredientes que no están en la receta" }),
    ]);
  });

  it("whenParse_givenPositionAndRecipeWithoutIngredients_thenRejected", () => {
    expect(recipeSchema.safeParse(recipeWithPositions([], [1])).success).toBe(false);
  });
});

describe("recipeFiltersSchema", () => {
  it("whenParse_givenQueryStrings_thenCoercesNumbers", () => {
    const result = recipeFiltersSchema.parse({ q: " pollo ", difficultyId: "2", maxTime: "45" });
    expect(result).toEqual({ q: "pollo", difficultyId: 2, maxTime: 45 });
  });

  it("whenParse_givenNothing_thenAllUndefined", () => {
    expect(recipeFiltersSchema.parse({})).toEqual({ q: undefined });
  });

  it("whenParse_givenBlankQuery_thenQueryUndefined", () => {
    expect(recipeFiltersSchema.parse({ q: "   " }).q).toBeUndefined();
  });

  it("whenParse_givenMaxTimeZero_thenAccepted", () => {
    expect(recipeFiltersSchema.parse({ maxTime: "0" }).maxTime).toBe(0);
  });

  it.each(["abc", "-3", "0"])("whenParse_givenInvalidDifficultyId%s_thenRejected", (value) => {
    expect(recipeFiltersSchema.safeParse({ difficultyId: value }).success).toBe(false);
  });

  it("whenParse_givenNegativeMaxTime_thenRejected", () => {
    expect(recipeFiltersSchema.safeParse({ maxTime: "-1" }).success).toBe(false);
  });
});
