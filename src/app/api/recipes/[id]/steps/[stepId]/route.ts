import { NextResponse, type NextRequest } from "next/server";
import { requireEditor } from "@/lib/auth/require-editor";
import { invalidateRecipe } from "@/lib/data/invalidate";
import { assertUuid, parseJsonBody, toErrorResponse } from "@/lib/http/responses";
import { updateStepSchema } from "@/lib/validation/step.schema";
import { STEP_NOT_FOUND, deleteStep, updateStep } from "@/services/step.service";

type Context = RouteContext<"/api/recipes/[id]/steps/[stepId]">;

/** Ids de la ruta validados (un id que no es UUID es un 404). */
async function readIds(ctx: Context): Promise<{ id: string; stepId: string }> {
  const { id, stepId } = await ctx.params;
  assertUuid(id, STEP_NOT_FOUND);
  assertUuid(stepId, STEP_NOT_FOUND);
  return { id, stepId };
}

/** PUT /api/recipes/[id]/steps/[stepId] — modifica (y opcionalmente mueve) un paso. */
export async function PUT(request: NextRequest, ctx: Context) {
  try {
    await requireEditor();
    const { id, stepId } = await readIds(ctx);
    const body = updateStepSchema.parse(await parseJsonBody(request));
    const step = await updateStep(id, stepId, body);
    invalidateRecipe(id);
    return NextResponse.json(step);
  } catch (error) {
    return toErrorResponse(error);
  }
}

/** DELETE /api/recipes/[id]/steps/[stepId] — borra y compacta la numeración. */
export async function DELETE(_request: NextRequest, ctx: Context) {
  try {
    await requireEditor();
    const { id, stepId } = await readIds(ctx);
    await deleteStep(id, stepId);
    invalidateRecipe(id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
