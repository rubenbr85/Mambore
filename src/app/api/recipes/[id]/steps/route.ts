import { NextResponse, type NextRequest } from "next/server";
import { requireEditor } from "@/lib/auth/require-editor";
import { invalidateRecipe } from "@/lib/data/invalidate";
import { assertUuid, parseJsonBody, toErrorResponse } from "@/lib/http/responses";
import { createStepSchema } from "@/lib/validation/step.schema";
import { RECIPE_NOT_FOUND } from "@/services/recipe.service";
import { createStep } from "@/services/step.service";

/** POST /api/recipes/[id]/steps — crea un paso (al final o en la posición indicada). */
export async function POST(request: NextRequest, ctx: RouteContext<"/api/recipes/[id]/steps">) {
  try {
    await requireEditor();
    const { id } = await ctx.params;
    assertUuid(id, RECIPE_NOT_FOUND);
    const body = createStepSchema.parse(await parseJsonBody(request));
    const step = await createStep(id, body);
    invalidateRecipe(id);
    return NextResponse.json(step, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
