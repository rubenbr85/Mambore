import { z } from "zod";
import { recipeStepSchema } from "@/lib/validation/step.schema";

const optionalUrl = z
  .string()
  .trim()
  .nullish()
  .transform((value) => (value ? value : null))
  .pipe(z.url("URL no válida").nullable());

export const ingredientSchema = z.object({
  rawText: z.string().trim().min(1, "El ingrediente no puede estar vacío").max(300),
  normalized: z
    .string()
    .trim()
    .max(150)
    .nullish()
    .transform((value) => (value ? value : null)),
});

function hasUniqueStepNumbers(steps: { stepNumber: number }[]): boolean {
  const numbers = steps.map((step) => step.stepNumber);
  return new Set(numbers).size === numbers.length;
}

function hasKnownIngredients(recipe: { ingredients: unknown[]; steps: { ingredientPositions: number[] }[] }): boolean {
  return recipe.steps.every((step) =>
    step.ingredientPositions.every((position) => position <= recipe.ingredients.length),
  );
}

/** Receta completa: se usa tanto para crear (POST) como para reemplazar (PUT). */
export const recipeSchema = z
  .object({
    title: z.string().trim().min(1, "El título es obligatorio").max(200),
    description: z.string().trim().max(5000).default(""),
    imageUrl: optionalUrl,
    referenceUrl: optionalUrl,
    difficultyId: z.int().positive(),
    totalTimeMinutes: z.int().min(0),
    ingredients: z.array(ingredientSchema).default([]),
    steps: z
      .array(recipeStepSchema)
      .default([])
      .refine(hasUniqueStepNumbers, { message: "Hay pasos con el mismo stepNumber" }),
  })
  .refine(hasKnownIngredients, {
    path: ["steps"],
    message: "Hay pasos con ingredientes que no están en la receta",
  });

/** Query de GET /api/recipes. Los valores llegan como texto. */
export const recipeFiltersSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => (value ? value : undefined)),
  difficultyId: z.coerce.number().int().positive().optional(),
  maxTime: z.coerce.number().int().min(0).optional(),
});

export type CreateRecipeRequest = z.infer<typeof recipeSchema>;
export type IngredientRequest = z.infer<typeof ingredientSchema>;
export type RecipeFilters = z.infer<typeof recipeFiltersSchema>;
