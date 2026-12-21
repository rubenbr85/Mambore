import { NextResponse, type NextRequest } from "next/server";
import { requireEditor } from "@/lib/auth/require-editor";
import { invalidateRecipe } from "@/lib/data/invalidate";
import { assertUuid, parseJsonBody, toErrorResponse } from "@/lib/http/responses";
import { recipeSchema } from "@/lib/validation/recipe.schema";
import {
  RECIPE_NOT_FOUND,
  deleteRecipe,
  getRecipeById,
  updateRecipe,
} from "@/services/recipe.service";

type Context = RouteContext<"/api/recipes/[id]">;

/** GET /api/recipes/[id] — detalle público. */
export async function GET(_request: NextRequest, ctx: Context) {
  try {
    const { id } = await ctx.params;
    assertUuid(id, RECIPE_NOT_FOUND);
    return NextResponse.json(await getRecipeById(id));
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** PUT /api/recipes/[id] — reemplaza receta, ingredientes y pasos. Solo editores. */
export async function PUT(request: NextRequest, ctx: Context) {
  try {
    await requireEditor();
    const { id } = await ctx.params;
    assertUuid(id, RECIPE_NOT_FOUND);
    const body = recipeSchema.parse(await parseJsonBody(request));
    const recipe = await updateRecipe(id, body);
    invalidateRecipe(id);
    return NextResponse.json(recipe);
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** DELETE /api/recipes/[id] — borra en cascada. Solo editores. */
export async function DELETE(_request: NextRequest, ctx: Context) {
  try {
    await requireEditor();
    const { id } = await ctx.params;
    assertUuid(id, RECIPE_NOT_FOUND);
    await deleteRecipe(id);
    invalidateRecipe(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
