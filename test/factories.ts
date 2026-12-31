// Factorías de datos de prueba compartidas por los tests.
import type { CreateRecipeRequest } from "@/lib/validation/recipe.schema";
import type { CreateStepRequest, RecipeStepRequest } from "@/lib/validation/step.schema";
import type { IngredientDto } from "@/types/recipe";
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
    ingredientPositions: [],
  };
}

export function ingredientRow(position = 1, rawText = "500 g de calabaza"): IngredientDto {
  return { id: `ing-${position}`, rawText, normalized: null, position };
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
    ingredients: [],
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

export const OWN_IMAGE_URL = "https://abc123.public.blob.vercel-storage.com/recipes/foto.jpg";

/** Cabeceras mínimas de cada formato de imagen admitido. */
export const JPEG_BYTES = [0xff, 0xd8, 0xff, 0xe0];
export const PNG_BYTES = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
export const WEBP_BYTES = [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];

export function imageFile(bytes: number[] = JPEG_BYTES, name = "foto.jpg"): File {
  return new File([new Uint8Array(bytes)], name, { type: "image/jpeg" });
}
