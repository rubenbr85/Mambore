import { describe, expect, it } from "vitest";
import { createStepSchema, recipeStepSchema, updateStepSchema } from "@/lib/validation/step.schema";

function validStep(overrides: Record<string, unknown> = {}) {
  return { stepNumber: 1, description: "Picar la cebolla", speed: 5, power: 8, timeSeconds: 10, ...overrides };
}

describe("recipeStepSchema", () => {
  it("whenParse_givenValidStep_thenReturnsStepWithMissingMachineFieldsAsNull", () => {
    // Given
    const input = validStep();
    // When
    const result = recipeStepSchema.parse(input);
    // Then
    expect(result).toEqual({
      stepNumber: 1,
      description: "Picar la cebolla",
      jar: null,
      blade: null,
      speed: 5,
      temperature: null,
      power: 8,
      timeSeconds: 10,
      ingredientPositions: [],
    });
  });

  it("whenParse_givenRepeatedIngredientPositions_thenKeepsEachOnce", () => {
    const result = recipeStepSchema.parse(validStep({ ingredientPositions: [2, 1, 2] }));
    expect(result.ingredientPositions).toEqual([2, 1]);
  });

  it.each([0, -1, 1.5, "1"])("whenParse_givenInvalidIngredientPosition%s_thenRejected", (position) => {
    expect(recipeStepSchema.safeParse(validStep({ ingredientPositions: [position] })).success).toBe(false);
  });

  it.each([0, 12])("whenParse_givenSpeedAndPowerAtLimit%s_thenAccepted", (value) => {
    const result = recipeStepSchema.safeParse(validStep({ speed: value, power: value }));
    expect(result.success).toBe(true);
  });

  it.each([-1, 13, 2.5])("whenParse_givenSpeedOutOfRange%s_thenRejected", (value) => {
    expect(recipeStepSchema.safeParse(validStep({ speed: value })).success).toBe(false);
  });

  it.each([-1, 13])("whenParse_givenPowerOutOfRange%s_thenRejected", (value) => {
    expect(recipeStepSchema.safeParse(validStep({ power: value })).success).toBe(false);
  });

  it("whenParse_givenTimeSecondsZero_thenAccepted", () => {
    expect(recipeStepSchema.safeParse(validStep({ timeSeconds: 0 })).success).toBe(true);
  });

  it("whenParse_givenNegativeTimeSeconds_thenRejected", () => {
    expect(recipeStepSchema.safeParse(validStep({ timeSeconds: -1 })).success).toBe(false);
  });

  it("whenParse_givenStepNumberZero_thenRejected", () => {
    expect(recipeStepSchema.safeParse(validStep({ stepNumber: 0 })).success).toBe(false);
  });

  it("whenParse_givenBlankDescription_thenRejected", () => {
    expect(recipeStepSchema.safeParse(validStep({ description: "   " })).success).toBe(false);
  });

  it("whenParse_givenBlankJarAndBlade_thenStoredAsNull", () => {
    const result = recipeStepSchema.parse(validStep({ jar: "  ", blade: "" }));
    expect(result.jar).toBeNull();
    expect(result.blade).toBeNull();
  });

  it("whenParse_givenNegativeTemperature_thenRejected", () => {
    expect(recipeStepSchema.safeParse(validStep({ temperature: -5 })).success).toBe(false);
  });
});

describe("createStepSchema", () => {
  it("whenParse_givenNoStepNumber_thenStepNumberUndefined", () => {
    const result = createStepSchema.parse({ description: "Servir" });
    expect(result.stepNumber).toBeUndefined();
  });

  it("whenParse_givenStepNumberZero_thenRejected", () => {
    expect(createStepSchema.safeParse({ description: "Servir", stepNumber: 0 }).success).toBe(false);
  });
});

describe("updateStepSchema", () => {
  it("whenParse_givenSingleField_thenOnlyThatFieldPresent", () => {
    const result = updateStepSchema.parse({ speed: 3 });
    expect(result).toEqual({ speed: 3 });
  });

  it("whenParse_givenEmptyObject_thenRejected", () => {
    expect(updateStepSchema.safeParse({}).success).toBe(false);
  });

  it("whenParse_givenNullSpeed_thenClearsValue", () => {
    expect(updateStepSchema.parse({ speed: null })).toEqual({ speed: null });
  });

  it("whenParse_givenSpeedOutOfRange_thenRejected", () => {
    expect(updateStepSchema.safeParse({ speed: 13 }).success).toBe(false);
  });

  it("whenParse_givenStepNumberZero_thenRejected", () => {
    expect(updateStepSchema.safeParse({ stepNumber: 0 }).success).toBe(false);
  });
});
