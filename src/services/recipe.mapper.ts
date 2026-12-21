import type { IngredientRequest } from "@/lib/validation/recipe.schema";
import type { RecipeStepRequest } from "@/lib/validation/step.schema";
import type {
  DifficultyDto,
  IngredientDto,
  RecipeDetail,
  RecipeListItem,
  StepDto,
} from "@/types/recipe";

// Formas mínimas que devuelve Prisma con los select/include de recipe.service.ts.
export type DifficultyRow = { id: number; code: string; name: string };

export type RecipeListRow = {
  id: string;
  title: string;
  imageUrl: string | null;
  totalTimeMinutes: number;
  difficulty: DifficultyRow;
};

export type StepRow = StepDto & { recipeId?: string };

export type RecipeDetailRow = RecipeListRow & {
  description: string;
  referenceUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  ingredients: IngredientDto[];
  steps: StepRow[];
};

export type IngredientCreateRow = { rawText: string; normalized: string | null; position: number };
export type StepCreateRow = Omit<RecipeStepRequest, "stepNumber"> & { stepNumber: number };

export function toDifficultyDto(row: DifficultyRow): DifficultyDto {
  return { id: row.id, code: row.code, name: row.name };
}

export function toRecipeListItem(row: RecipeListRow): RecipeListItem {
  return {
    id: row.id,
    title: row.title,
    imageUrl: row.imageUrl,
    difficulty: toDifficultyDto(row.difficulty),
    totalTimeMinutes: row.totalTimeMinutes,
  };
}

export function toStepDto(row: StepRow): StepDto {
  return {
    id: row.id,
    stepNumber: row.stepNumber,
    description: row.description,
    jar: row.jar,
    blade: row.blade,
    speed: row.speed,
    temperature: row.temperature,
    power: row.power,
    timeSeconds: row.timeSeconds,
  };
}

function toIngredientDto(row: IngredientDto): IngredientDto {
  return { id: row.id, rawText: row.rawText, normalized: row.normalized, position: row.position };
}

export function toRecipeDetail(row: RecipeDetailRow): RecipeDetail {
  return {
    ...toRecipeListItem(row),
    description: row.description,
    referenceUrl: row.referenceUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    ingredients: row.ingredients.map(toIngredientDto),
    steps: row.steps.map(toStepDto),
  };
}

/** Filas de ingredientes: la posición es el orden en que llegan (1..n). */
export function buildIngredientRows(ingredients: IngredientRequest[]): IngredientCreateRow[] {
  return ingredients.map((ingredient, index) => ({
    rawText: ingredient.rawText,
    normalized: ingredient.normalized,
    position: index + 1,
  }));
}

/** Filas de pasos: se ordenan por el stepNumber recibido y se renumeran 1..n sin huecos. */
export function buildStepRows(steps: RecipeStepRequest[]): StepCreateRow[] {
  const sorted = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);
  return sorted.map((step, index) => ({ ...step, stepNumber: index + 1 }));
}
