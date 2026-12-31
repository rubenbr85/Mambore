import { z } from "zod";

/** Velocidad y potencia del robot: enteros de 0 a 12. */
const machineLevel = z.int().min(0).max(12);

/** Texto opcional: vacío o solo espacios se guarda como null. */
const optionalText = z
  .string()
  .trim()
  .max(100)
  .nullish()
  .transform((value) => (value ? value : null));

/** Campos de un paso. La configuración de máquina es opcional (null = sin indicar). */
export const stepFieldsSchema = z.object({
  description: z.string().trim().min(1, "La descripción es obligatoria").max(2000),
  jar: optionalText,
  blade: optionalText,
  speed: machineLevel.nullish().transform((value) => value ?? null),
  temperature: z.int().min(0).max(300).nullish().transform((value) => value ?? null),
  power: machineLevel.nullish().transform((value) => value ?? null),
  timeSeconds: z.int().min(0).nullish().transform((value) => value ?? null),
});

export const stepNumberSchema = z.int().min(1, "stepNumber debe ser >= 1");

/**
 * Ingredientes del paso: posiciones (1..n) en la lista `ingredients` de la misma
 * petición. No son ids porque el PUT de receta recrea los ingredientes.
 */
const ingredientPositionsSchema = z
  .array(z.int().min(1))
  .default([])
  .transform((positions) => [...new Set(positions)]);

/** Paso dentro de una receta completa (POST/PUT de receta). */
export const recipeStepSchema = stepFieldsSchema.extend({
  stepNumber: stepNumberSchema,
  ingredientPositions: ingredientPositionsSchema,
});

/** POST /api/recipes/[id]/steps. Sin stepNumber se añade al final. */
export const createStepSchema = stepFieldsSchema.extend({
  stepNumber: stepNumberSchema.optional(),
});

/** PUT /api/recipes/[id]/steps/[stepId]: parcial, al menos un campo. */
export const updateStepSchema = z
  .object({
    description: stepFieldsSchema.shape.description.optional(),
    jar: optionalText.optional(),
    blade: optionalText.optional(),
    speed: machineLevel.nullable().optional(),
    temperature: z.int().min(0).max(300).nullable().optional(),
    power: machineLevel.nullable().optional(),
    timeSeconds: z.int().min(0).nullable().optional(),
    stepNumber: stepNumberSchema.optional(),
  })
  .refine((value) => Object.keys(value).length > 0, {
    message: "Indica al menos un campo a modificar",
  });

export type RecipeStepRequest = z.infer<typeof recipeStepSchema>;
export type CreateStepRequest = z.infer<typeof createStepSchema>;
export type UpdateStepRequest = z.infer<typeof updateStepSchema>;
