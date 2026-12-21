import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/auth/require-editor";
import { NotFoundError } from "@/lib/http/errors";
import { RECIPE_ID, STEP_ID } from "../factories";
import { jsonRequest, rawRequest, recipeContext, stepContext } from "./route-helpers";

const requireEditor = vi.fn();
const stepService = { createStep: vi.fn(), updateStep: vi.fn(), deleteStep: vi.fn() };

vi.mock("@/lib/auth/require-editor", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/require-editor")>()),
  requireEditor: () => requireEditor(),
}));
vi.mock("@/services/step.service", () => ({ ...stepService, STEP_NOT_FOUND: "Paso no encontrado" }));
vi.mock("@/services/recipe.service", () => ({ RECIPE_NOT_FOUND: "Receta no encontrada" }));
const invalidateRecipe = vi.fn();
vi.mock("@/lib/data/invalidate", () => ({ invalidateRecipe: (id?: string) => invalidateRecipe(id) }));
vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const collection = await import("@/app/api/recipes/[id]/steps/route");
const item = await import("@/app/api/recipes/[id]/steps/[stepId]/route");

const STEP = { id: STEP_ID, stepNumber: 2, description: "Picar" };
const STEP_URL = `/api/recipes/${RECIPE_ID}/steps/${STEP_ID}`;

beforeEach(() => {
  vi.clearAllMocks();
  requireEditor.mockResolvedValue("ana@x.com");
});

describe("POST /api/recipes/[id]/steps", () => {
  it("whenPost_givenValidStep_then201WithCreatedStep", async () => {
    // Given
    stepService.createStep.mockResolvedValue(STEP);
    // When
    const response = await collection.POST(
      jsonRequest(`/api/recipes/${RECIPE_ID}/steps`, "POST", { description: "Picar", stepNumber: 2, speed: 5 }),
      recipeContext(RECIPE_ID),
    );
    // Then
    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(STEP);
    expect(stepService.createStep).toHaveBeenCalledWith(
      RECIPE_ID,
      expect.objectContaining({ description: "Picar", stepNumber: 2, speed: 5 }),
    );
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenPost_givenSpeedOutOfRange_then400WithoutCreating", async () => {
    const response = await collection.POST(
      jsonRequest(`/api/recipes/${RECIPE_ID}/steps`, "POST", { description: "Picar", speed: 13 }),
      recipeContext(RECIPE_ID),
    );

    expect(response.status).toBe(400);
    expect(stepService.createStep).not.toHaveBeenCalled();
  });

  it("whenPost_givenNoEditor_then401", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await collection.POST(
      jsonRequest(`/api/recipes/${RECIPE_ID}/steps`, "POST", { description: "Picar" }),
      recipeContext(RECIPE_ID),
    );

    expect(response.status).toBe(401);
    expect(stepService.createStep).not.toHaveBeenCalled();
  });

  it("whenPost_givenMissingRecipe_then404", async () => {
    stepService.createStep.mockRejectedValue(new NotFoundError("Receta no encontrada"));

    const response = await collection.POST(
      jsonRequest(`/api/recipes/${RECIPE_ID}/steps`, "POST", { description: "Picar" }),
      recipeContext(RECIPE_ID),
    );

    expect(response.status).toBe(404);
  });

  it("whenPost_givenNonUuidRecipeId_then404", async () => {
    const response = await collection.POST(
      jsonRequest("/api/recipes/abc/steps", "POST", { description: "Picar" }),
      recipeContext("abc"),
    );

    expect(response.status).toBe(404);
    expect(stepService.createStep).not.toHaveBeenCalled();
  });
});

describe("PUT /api/recipes/[id]/steps/[stepId]", () => {
  it("whenPut_givenPartialUpdate_then200AndPassesOnlyGivenFields", async () => {
    stepService.updateStep.mockResolvedValue(STEP);

    const response = await item.PUT(jsonRequest(STEP_URL, "PUT", { speed: 3 }), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(200);
    expect(stepService.updateStep).toHaveBeenCalledWith(RECIPE_ID, STEP_ID, { speed: 3 });
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenPut_givenEmptyBody_then400", async () => {
    const response = await item.PUT(jsonRequest(STEP_URL, "PUT", {}), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(400);
    expect(stepService.updateStep).not.toHaveBeenCalled();
  });

  it("whenPut_givenMalformedJson_then400", async () => {
    const response = await item.PUT(rawRequest(STEP_URL, "PUT", "nope"), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(400);
  });

  it("whenPut_givenNonUuidStepId_then404", async () => {
    const response = await item.PUT(jsonRequest(STEP_URL, "PUT", { speed: 3 }), stepContext(RECIPE_ID, "x"));

    expect(response.status).toBe(404);
    expect(stepService.updateStep).not.toHaveBeenCalled();
  });

  it("whenPut_givenNoEditor_then401", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await item.PUT(jsonRequest(STEP_URL, "PUT", { speed: 3 }), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(401);
    expect(stepService.updateStep).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/recipes/[id]/steps/[stepId]", () => {
  it("whenDelete_givenExistingStep_then204", async () => {
    stepService.deleteStep.mockResolvedValue(undefined);

    const response = await item.DELETE(jsonRequest(STEP_URL, "DELETE"), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(204);
    expect(stepService.deleteStep).toHaveBeenCalledWith(RECIPE_ID, STEP_ID);
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenDelete_givenMissingStep_then404", async () => {
    stepService.deleteStep.mockRejectedValue(new NotFoundError("Paso no encontrado"));

    const response = await item.DELETE(jsonRequest(STEP_URL, "DELETE"), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(404);
    expect(invalidateRecipe).not.toHaveBeenCalled();
  });

  it("whenDelete_givenNoEditor_then401WithoutDeleting", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await item.DELETE(jsonRequest(STEP_URL, "DELETE"), stepContext(RECIPE_ID, STEP_ID));

    expect(response.status).toBe(401);
    expect(stepService.deleteStep).not.toHaveBeenCalled();
  });
});
