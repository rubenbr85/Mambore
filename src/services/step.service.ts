import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/lib/http/errors";
import type { CreateStepRequest, UpdateStepRequest } from "@/lib/validation/step.schema";
import { assertRecipeExists, stepInclude } from "@/services/recipe.service";
import { toStepDto } from "@/services/recipe.mapper";
import { resolveInsertPosition, resolveMovePosition } from "@/services/step-ordering";
import type { StepDto } from "@/types/recipe";

export const STEP_NOT_FOUND = "Paso no encontrado";

/** Número temporal para "aparcar" un paso mientras se mueve (los reales empiezan en 1). */
const PARKED_STEP_NUMBER = 0;

/**
 * Suma `delta` (+1 / -1) al stepNumber de los pasos >= fromNumber.
 * Dos fases (pasar a negativo y volver) para no violar el índice único
 * (recipe_id, step_number) a mitad del UPDATE.
 */
export async function shiftSteps(
  tx: Prisma.TransactionClient,
  recipeId: string,
  fromNumber: number,
  delta: number,
): Promise<void> {
  await tx.$executeRaw`
    UPDATE steps SET step_number = -(step_number + ${delta})
    WHERE recipe_id = ${recipeId}::uuid AND step_number >= ${fromNumber}`;
  await tx.$executeRaw`
    UPDATE steps SET step_number = -step_number
    WHERE recipe_id = ${recipeId}::uuid AND step_number < 0`;
}

/** Crea un paso en la posición pedida (o al final) desplazando los siguientes. */
export async function createStep(recipeId: string, request: CreateStepRequest): Promise<StepDto> {
  const { stepNumber, ...fields } = request;
  const row = await prisma.$transaction(async (tx) => {
    await assertRecipeExists(tx, recipeId);
    const count = await tx.step.count({ where: { recipeId } });
    const position = resolveInsertPosition(stepNumber, count);
    await shiftSteps(tx, recipeId, position, 1);
    return tx.step.create({ data: { ...fields, recipeId, stepNumber: position }, include: stepInclude });
  });
  return toStepDto(row);
}

async function findStepOrThrow(tx: Prisma.TransactionClient, recipeId: string, stepId: string) {
  const step = await tx.step.findFirst({ where: { id: stepId, recipeId } });
  if (!step) {
    throw new NotFoundError(STEP_NOT_FOUND);
  }
  return step;
}

/** Mueve un paso a otra posición y devuelve la posición final (acotada a 1..n). */
async function moveStep(
  tx: Prisma.TransactionClient,
  step: { id: string; recipeId: string; stepNumber: number },
  requested: number,
): Promise<number> {
  const count = await tx.step.count({ where: { recipeId: step.recipeId } });
  const target = resolveMovePosition(requested, count);
  if (target === step.stepNumber) {
    return target;
  }
  await tx.step.update({ where: { id: step.id }, data: { stepNumber: PARKED_STEP_NUMBER } });
  await shiftSteps(tx, step.recipeId, step.stepNumber + 1, -1);
  await shiftSteps(tx, step.recipeId, target, 1);
  return target;
}

/** Modifica un paso; si cambia stepNumber, reordena el resto. */
export async function updateStep(recipeId: string, stepId: string, request: UpdateStepRequest): Promise<StepDto> {
  const { stepNumber, ...fields } = request;
  const row = await prisma.$transaction(async (tx) => {
    const step = await findStepOrThrow(tx, recipeId, stepId);
    const finalNumber = stepNumber === undefined ? step.stepNumber : await moveStep(tx, step, stepNumber);
    return tx.step.update({
      where: { id: stepId },
      data: { ...fields, stepNumber: finalNumber },
      include: stepInclude,
    });
  });
  return toStepDto(row);
}

/** Borra un paso y compacta la numeración de los siguientes. */
export async function deleteStep(recipeId: string, stepId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const step = await findStepOrThrow(tx, recipeId, stepId);
    await tx.step.delete({ where: { id: stepId } });
    await shiftSteps(tx, recipeId, step.stepNumber + 1, -1);
  });
}
