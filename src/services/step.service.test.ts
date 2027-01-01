import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotFoundError } from "@/lib/http/errors";
import { RECIPE_ID, STEP_ID, createStepRequest, ingredientRow, stepRow } from "../../test/factories";
import { createPrismaMock, sqlOf } from "../../test/prisma-mock";

const prisma = createPrismaMock();
vi.mock("@/lib/prisma", () => ({ prisma }));

const service = await import("@/services/step.service");
const { stepInclude } = await import("@/services/recipe.service");

/** [desde, delta] de cada desplazamiento (cada uno son 2 $executeRaw). */
function shifts(): [number, number][] {
  const calls = prisma.$executeRaw.mock.calls;
  const result: [number, number][] = [];
  for (let index = 0; index < calls.length; index += 2) {
    const [, delta, , fromNumber] = calls[index];
    result.push([fromNumber as number, delta as number]);
  }
  return result;
}

function givenRecipeExists(stepCount: number): void {
  prisma.recipe.findUnique.mockResolvedValue({ id: RECIPE_ID });
  prisma.step.count.mockResolvedValue(stepCount);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("shiftSteps", () => {
  it("whenShift_givenDelta_thenTwoPhaseUpdateThroughNegativeNumbers", async () => {
    await service.shiftSteps(prisma as never, RECIPE_ID, 3, 1);

    expect(prisma.$executeRaw).toHaveBeenCalledTimes(2);
    const [first, second] = prisma.$executeRaw.mock.calls;
    expect(sqlOf(first)).toContain("SET step_number = -(step_number + ?)");
    expect(first.slice(1)).toEqual([1, RECIPE_ID, 3]);
    expect(sqlOf(second)).toContain("SET step_number = -step_number");
    expect(sqlOf(second)).toContain("step_number < 0");
  });
});

describe("createStep", () => {
  it("whenCreate_givenNoStepNumber_thenAppendsAtEnd", async () => {
    // Given
    givenRecipeExists(3);
    prisma.step.create.mockResolvedValue(stepRow(4));
    // When
    const result = await service.createStep(RECIPE_ID, createStepRequest());
    // Then
    expect(result.stepNumber).toBe(4);
    expect(prisma.step.create.mock.calls[0][0].data).toEqual(
      expect.objectContaining({ recipeId: RECIPE_ID, stepNumber: 4, description: "Servir" }),
    );
    expect(prisma.step.create.mock.calls[0][0].include).toEqual(stepInclude);
    expect(result.ingredients).toEqual([]);
  });

  it("whenCreate_givenOccupiedPosition_thenShiftsFollowingStepsBeforeInserting", async () => {
    givenRecipeExists(3);
    prisma.step.create.mockResolvedValue(stepRow(2));

    await service.createStep(RECIPE_ID, createStepRequest({ stepNumber: 2, description: "Nuevo" }));

    expect(shifts()).toEqual([[2, 1]]);
    expect(prisma.step.create.mock.calls[0][0].data.stepNumber).toBe(2);
    expect(prisma.$executeRaw.mock.invocationCallOrder[1]).toBeLessThan(
      prisma.step.create.mock.invocationCallOrder[0],
    );
  });

  it("whenCreate_givenMissingRecipe_thenThrowsNotFoundAndWritesNothing", async () => {
    prisma.recipe.findUnique.mockResolvedValue(null);

    await expect(
      service.createStep(RECIPE_ID, createStepRequest()),
    ).rejects.toBeInstanceOf(NotFoundError);
    expect(prisma.$executeRaw).not.toHaveBeenCalled();
    expect(prisma.step.create).not.toHaveBeenCalled();
  });
});

describe("updateStep", () => {
  it("whenUpdate_givenFieldsOnly_thenUpdatesWithoutReordering", async () => {
    // Given
    prisma.step.findFirst.mockResolvedValue(stepRow(2));
    prisma.step.update.mockResolvedValue(stepRow(2, { speed: 3 }));
    // When
    const result = await service.updateStep(RECIPE_ID, STEP_ID, { speed: 3 });
    // Then
    expect(result.speed).toBe(3);
    expect(prisma.$executeRaw).not.toHaveBeenCalled();
    expect(prisma.step.update).toHaveBeenCalledWith({
      where: { id: STEP_ID },
      data: { speed: 3, stepNumber: 2 },
      include: stepInclude,
    });
  });

  it("whenUpdate_givenStepWithIngredients_thenReturnsThemUnchanged", async () => {
    prisma.step.findFirst.mockResolvedValue(stepRow(2));
    prisma.step.update.mockResolvedValue(stepRow(2, { ingredients: [{ ingredient: ingredientRow() }] }));

    const result = await service.updateStep(RECIPE_ID, STEP_ID, { speed: 3 });

    expect(result.ingredients).toEqual([ingredientRow()]);
    expect(prisma.stepIngredient.createMany).not.toHaveBeenCalled();
  });

  it("whenUpdate_givenStepFromAnotherRecipe_thenSearchesByBothIds", async () => {
    prisma.step.findFirst.mockResolvedValue(null);

    await expect(service.updateStep(RECIPE_ID, STEP_ID, { speed: 3 })).rejects.toBeInstanceOf(NotFoundError);
    expect(prisma.step.findFirst).toHaveBeenCalledWith({ where: { id: STEP_ID, recipeId: RECIPE_ID } });
    expect(prisma.step.update).not.toHaveBeenCalled();
  });

  it("whenUpdate_givenMoveForward_thenParksClosesGapAndOpensTarget", async () => {
    // Given: 4 pasos, el 1 pasa a la posición 3
    prisma.step.findFirst.mockResolvedValue(stepRow(1));
    prisma.step.count.mockResolvedValue(4);
    prisma.step.update.mockResolvedValue(stepRow(3));
    // When
    await service.updateStep(RECIPE_ID, STEP_ID, { stepNumber: 3 });
    // Then
    expect(prisma.step.update.mock.calls[0][0]).toEqual({ where: { id: STEP_ID }, data: { stepNumber: 0 } });
    expect(shifts()).toEqual([
      [2, -1],
      [3, 1],
    ]);
    expect(prisma.step.update.mock.calls[1][0].data).toEqual({ stepNumber: 3 });
  });

  it("whenUpdate_givenMoveBeyondLast_thenMovesToLastPosition", async () => {
    prisma.step.findFirst.mockResolvedValue(stepRow(1));
    prisma.step.count.mockResolvedValue(3);
    prisma.step.update.mockResolvedValue(stepRow(3));

    await service.updateStep(RECIPE_ID, STEP_ID, { stepNumber: 99 });

    expect(prisma.step.update.mock.calls[1][0].data.stepNumber).toBe(3);
  });

  it("whenUpdate_givenSameStepNumber_thenNoReordering", async () => {
    prisma.step.findFirst.mockResolvedValue(stepRow(2));
    prisma.step.count.mockResolvedValue(3);
    prisma.step.update.mockResolvedValue(stepRow(2));

    await service.updateStep(RECIPE_ID, STEP_ID, { stepNumber: 2 });

    expect(prisma.$executeRaw).not.toHaveBeenCalled();
    expect(prisma.step.update).toHaveBeenCalledTimes(1);
  });
});

describe("deleteStep", () => {
  it("whenDelete_givenExistingStep_thenDeletesAndCompactsFollowing", async () => {
    // Given
    prisma.step.findFirst.mockResolvedValue(stepRow(2));
    // When
    await service.deleteStep(RECIPE_ID, STEP_ID);
    // Then
    expect(prisma.step.delete).toHaveBeenCalledWith({ where: { id: STEP_ID } });
    expect(shifts()).toEqual([[3, -1]]);
  });

  it("whenDelete_givenMissingStep_thenThrowsNotFoundAndWritesNothing", async () => {
    prisma.step.findFirst.mockResolvedValue(null);

    await expect(service.deleteStep(RECIPE_ID, STEP_ID)).rejects.toBeInstanceOf(NotFoundError);
    expect(prisma.step.delete).not.toHaveBeenCalled();
    expect(prisma.$executeRaw).not.toHaveBeenCalled();
  });
});
