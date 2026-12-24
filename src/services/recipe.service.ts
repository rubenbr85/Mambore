import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/lib/http/errors";
import type { CreateRecipeRequest, RecipeFilters } from "@/lib/validation/recipe.schema";
import { deleteRecipeImage } from "@/services/image.service";
import { findRecipeIdsMatching } from "@/services/recipe-search";
import {
  buildIngredientRows,
  buildStepRows,
  toRecipeDetail,
  toRecipeListItem,
} from "@/services/recipe.mapper";
import type { RecipeDetail, RecipeListItem } from "@/types/recipe";

export const RECIPE_NOT_FOUND = "Receta no encontrada";

const difficultySelect = { select: { id: true, code: true, name: true } } as const;

const listSelect = {
  id: true,
  title: true,
  imageUrl: true,
  totalTimeMinutes: true,
  difficulty: difficultySelect,
} as const;

const detailInclude = {
  difficulty: difficultySelect,
  ingredients: { orderBy: { position: "asc" } },
  steps: { orderBy: { stepNumber: "asc" } },
} as const;

/** Listado ligero (sin ingredientes ni pasos), con búsqueda y filtros opcionales. */
export async function listRecipes(filters: RecipeFilters): Promise<RecipeListItem[]> {
  const ids = filters.q ? await findRecipeIdsMatching(filters.q) : undefined;
  if (ids && ids.length === 0) {
    return [];
  }
  const rows = await prisma.recipe.findMany({
    where: buildListWhere(filters, ids),
    select: listSelect,
    orderBy: { createdAt: "desc" },
  });
  return rows.map(toRecipeListItem);
}

export function buildListWhere(filters: RecipeFilters, ids: string[] | undefined): Prisma.RecipeWhereInput {
  return {
    id: ids ? { in: ids } : undefined,
    difficultyId: filters.difficultyId,
    totalTimeMinutes: filters.maxTime === undefined ? undefined : { lte: filters.maxTime },
  };
}

/** Receta completa con ingredientes y pasos ordenados. */
export async function getRecipeById(id: string): Promise<RecipeDetail> {
  const row = await prisma.recipe.findUnique({ where: { id }, include: detailInclude });
  if (!row) {
    throw new NotFoundError(RECIPE_NOT_FOUND);
  }
  return toRecipeDetail(row);
}

function recipeFields(request: CreateRecipeRequest) {
  return {
    title: request.title,
    description: request.description,
    imageUrl: request.imageUrl,
    referenceUrl: request.referenceUrl,
    difficultyId: request.difficultyId,
    totalTimeMinutes: request.totalTimeMinutes,
  };
}

/** Crea receta, ingredientes y pasos en una sola operación. */
export async function createRecipe(request: CreateRecipeRequest): Promise<RecipeDetail> {
  const row = await prisma.recipe.create({
    data: {
      ...recipeFields(request),
      ingredients: { createMany: { data: buildIngredientRows(request.ingredients) } },
      steps: { createMany: { data: buildStepRows(request.steps) } },
    },
    include: detailInclude,
  });
  return toRecipeDetail(row);
}

/**
 * Reemplaza la receta entera: datos, ingredientes y pasos (los pasos
 * reciben ids nuevos). Todo en una transacción. La foto anterior se borra
 * después de confirmarla, para no perderla si algo falla.
 */
export async function updateRecipe(id: string, request: CreateRecipeRequest): Promise<RecipeDetail> {
  const { row, previousImageUrl } = await prisma.$transaction(async (tx) => {
    const previous = await tx.recipe.findUnique({ where: { id }, select: { imageUrl: true } });
    if (!previous) {
      throw new NotFoundError(RECIPE_NOT_FOUND);
    }
    await tx.ingredient.deleteMany({ where: { recipeId: id } });
    await tx.step.deleteMany({ where: { recipeId: id } });
    const updated = await tx.recipe.update({
      where: { id },
      data: {
        ...recipeFields(request),
        ingredients: { createMany: { data: buildIngredientRows(request.ingredients) } },
        steps: { createMany: { data: buildStepRows(request.steps) } },
      },
      include: detailInclude,
    });
    return { row: updated, previousImageUrl: previous.imageUrl };
  });
  if (previousImageUrl !== request.imageUrl) {
    await deleteRecipeImage(previousImageUrl);
  }
  return toRecipeDetail(row);
}

/** Borra la receta y su foto; ingredientes y pasos caen en cascada (FK ON DELETE CASCADE). */
export async function deleteRecipe(id: string): Promise<void> {
  const recipe = await prisma.recipe.findUnique({ where: { id }, select: { imageUrl: true } });
  const result = await prisma.recipe.deleteMany({ where: { id } });
  if (result.count === 0) {
    throw new NotFoundError(RECIPE_NOT_FOUND);
  }
  await deleteRecipeImage(recipe?.imageUrl ?? null);
}

export async function assertRecipeExists(tx: Prisma.TransactionClient, id: string): Promise<void> {
  const recipe = await tx.recipe.findUnique({ where: { id }, select: { id: true } });
  if (!recipe) {
    throw new NotFoundError(RECIPE_NOT_FOUND);
  }
}
