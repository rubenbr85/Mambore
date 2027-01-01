// DTOs de respuesta de la API. Los tipos de petición se infieren de los
// esquemas Zod en src/lib/validation/.

export type DifficultyDto = {
  id: number;
  code: string;
  name: string;
};

export type RecipeListItem = {
  id: string;
  title: string;
  imageUrl: string | null;
  difficulty: DifficultyDto;
  totalTimeMinutes: number;
};

export type IngredientDto = {
  id: string;
  rawText: string;
  normalized: string | null;
  position: number;
};

export type StepDto = {
  id: string;
  stepNumber: number;
  description: string;
  jar: string | null;
  blade: string | null;
  speed: number | null;
  temperature: number | null;
  power: number | null;
  timeSeconds: number | null;
  /** Ingredientes relacionados con el paso, en el orden de la receta. Vacío si no hay. */
  ingredients: IngredientDto[];
};

export type RecipeDetail = RecipeListItem & {
  description: string;
  referenceUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ingredients: IngredientDto[];
  steps: StepDto[];
};

export type ApiErrorCode = "VALIDATION_ERROR" | "NOT_FOUND" | "UNAUTHORIZED" | "INTERNAL_ERROR";

export type ApiErrorBody = {
  error: {
    code: ApiErrorCode;
    message: string;
    details?: unknown;
  };
};
