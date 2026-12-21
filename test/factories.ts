// Factorías de datos de prueba compartidas por los tests.
import type { CreateRecipeRequest } from "@/lib/validation/recipe.schema";
import type { CreateStepRequest, RecipeStepRequest } from "@/lib/validation/step.schema";
import type { RecipeDetailRow, RecipeListRow, StepRow } from "@/services/recipe.mapper";

export const RECIPE_ID = "11111111-1111-4111-8111-111111111111";
export const STEP_ID = "22222222-2222-4222-8222-222222222222";
export const CREATED_AT = new Date("2026-12-01T10:00:00.000Z");
export const UPDATED_AT = new Date("2026-12-02T10:00:00.000Z");

export function difficultyRow() {
  return { id: 1, code: "EASY", name: "Fácil" };
}

export function stepRequest(stepNumber: number, description = `Paso ${stepNumber}`): RecipeStepRequest {
  return {
    stepNumber,
    description,
    jar: null,
    blade: null,
    speed: null,
    temperature: null,
    power: null,
    timeSeconds: null,
  };
}

export function recipeRequest(overrides: Partial<CreateRecipeRequest> = {}): CreateRecipeRequest {
  return {
    title: "Crema de calabaza",
    description: "Suave y rápida",
    imageUrl: null,
    referenceUrl: null,
    difficultyId: 1,
    totalTimeMinutes: 30,
    ingredients: [{ rawText: "500 g de calabaza", normalized: "calabaza" }],
    steps: [stepRequest(1)],
    ...overrides,
  };
}

export function stepRow(stepNumber = 1, overrides: Partial<StepRow> = {}): StepRow {
  return {
    id: STEP_ID,
    recipeId: RECIPE_ID,
    stepNumber,
    description: `Paso ${stepNumber}`,
    jar: "Jarra principal",
    blade: "Cuchilla picadora",
    speed: 5,
    temperature: 100,
    power: 8,
    timeSeconds: 300,
    ...overrides,
  };
}

export function recipeListRow(overrides: Partial<RecipeListRow> = {}): RecipeListRow {
  return {
    id: RECIPE_ID,
    title: "Crema de calabaza",
    imageUrl: "https://img.example.com/crema.jpg",
    totalTimeMinutes: 30,
    difficulty: difficultyRow(),
    ...overrides,
  };
}

export function recipeDetailRow(overrides: Partial<RecipeDetailRow> = {}): RecipeDetailRow {
  return {
    ...recipeListRow(),
    description: "Suave y rápida",
    referenceUrl: null,
    createdAt: CREATED_AT,
    updatedAt: UPDATED_AT,
    ingredients: [{ id: "ing-1", rawText: "500 g de calabaza", normalized: "calabaza", position: 1 }],
    steps: [stepRow(1)],
    ...overrides,
  };
}

export function createStepRequest(overrides: Partial<CreateStepRequest> = {}): CreateStepRequest {
  return {
    description: "Servir",
    jar: null,
    blade: null,
    speed: null,
    temperature: null,
    power: null,
    timeSeconds: null,
    ...overrides,
  };
}
