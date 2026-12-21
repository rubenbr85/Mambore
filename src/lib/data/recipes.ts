import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { NotFoundError } from "@/lib/http/errors";
import { RECIPES_TAG, recipeTag } from "@/lib/data/tags";
import { isUuid } from "@/lib/uuid";
import type { RecipeFilters } from "@/lib/validation/recipe.schema";
import { listDifficulties } from "@/services/difficulty.service";
import { getRecipeById, listRecipes } from "@/services/recipe.service";
import type { DifficultyDto, RecipeDetail, RecipeListItem } from "@/types/recipe";

// Lecturas cacheadas para Server Components. Se invalidan desde los route
// handlers de escritura (src/lib/data/invalidate.ts).

export async function getRecipeList(filters: RecipeFilters): Promise<RecipeListItem[]> {
  "use cache";
  cacheTag(RECIPES_TAG);
  cacheLife("hours");
  return listRecipes(filters);
}

/** Receta completa o null si no existe (la página decide mostrar 404). */
export async function getRecipe(id: string): Promise<RecipeDetail | null> {
  "use cache";
  if (!isUuid(id)) {
    return null;
  }
  cacheTag(RECIPES_TAG, recipeTag(id));
  cacheLife("hours");
  try {
    return await getRecipeById(id);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return null;
    }
    throw error;
  }
}

export async function getDifficulties(): Promise<DifficultyDto[]> {
  "use cache";
  cacheTag("difficulties");
  cacheLife("days");
  return listDifficulties();
}
