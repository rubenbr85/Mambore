import { NextResponse, connection, type NextRequest } from "next/server";
import { requireEditor } from "@/lib/auth/require-editor";
import { invalidateRecipe } from "@/lib/data/invalidate";
import { parseJsonBody, toErrorResponse } from "@/lib/http/responses";
import { recipeFiltersSchema, recipeSchema } from "@/lib/validation/recipe.schema";
import { createRecipe, listRecipes } from "@/services/recipe.service";

/** GET /api/recipes?q=&difficultyId=&maxTime= — público. */
export async function GET(request: NextRequest) {
  // Siempre en tiempo de petición (fuera del try: interrumpe el prerender con una señal interna).
  await connection();
  try {
    const params = request.nextUrl.searchParams;
    const filters = recipeFiltersSchema.parse({
      q: params.get("q") ?? undefined,
      difficultyId: params.get("difficultyId") ?? undefined,
      maxTime: params.get("maxTime") ?? undefined,
    });
    return NextResponse.json(await listRecipes(filters));
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** POST /api/recipes — crea receta con ingredientes y pasos. Solo editores. */
export async function POST(request: NextRequest) {
  try {
    await requireEditor();
    const body = recipeSchema.parse(await parseJsonBody(request));
    const recipe = await createRecipe(body);
    invalidateRecipe(recipe.id);
    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
