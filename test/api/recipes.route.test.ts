import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/auth/require-editor";
import { NotFoundError } from "@/lib/http/errors";
import { RECIPE_ID, recipeRequest, stepRequest } from "../factories";
import { jsonRequest, rawRequest, recipeContext } from "./route-helpers";

const requireEditor = vi.fn();
const service = {
  listRecipes: vi.fn(),
  createRecipe: vi.fn(),
  getRecipeById: vi.fn(),
  updateRecipe: vi.fn(),
  deleteRecipe: vi.fn(),
};

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/lib/auth/require-editor", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/require-editor")>()),
  requireEditor: () => requireEditor(),
}));
vi.mock("@/services/recipe.service", () => ({ ...service, RECIPE_NOT_FOUND: "Receta no encontrada" }));
const invalidateRecipe = vi.fn();
vi.mock("@/lib/data/invalidate", () => ({ invalidateRecipe: (id?: string) => invalidateRecipe(id) }));
vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const collection = await import("@/app/api/recipes/route");
const item = await import("@/app/api/recipes/[id]/route");

const DETAIL = { id: RECIPE_ID, title: "Crema de calabaza" };

beforeEach(() => {
  vi.clearAllMocks();
  requireEditor.mockResolvedValue("ana@x.com");
});

describe("GET /api/recipes", () => {
  it("whenGet_givenQueryParams_thenPassesParsedFiltersAndReturns200", async () => {
    // Given
    service.listRecipes.mockResolvedValue([DETAIL]);
    // When
    const response = await collection.GET(jsonRequest("/api/recipes?q=limon&difficultyId=2&maxTime=30", "GET"));
    // Then
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([DETAIL]);
    expect(service.listRecipes).toHaveBeenCalledWith({ q: "limon", difficultyId: 2, maxTime: 30 });
  });

  it("whenGet_givenInvalidFilter_then400WithoutCallingService", async () => {
    const response = await collection.GET(jsonRequest("/api/recipes?maxTime=-5", "GET"));

    expect(response.status).toBe(400);
    expect(service.listRecipes).not.toHaveBeenCalled();
  });

  it("whenGet_givenNoSession_thenStillPublic", async () => {
    service.listRecipes.mockResolvedValue([]);

    const response = await collection.GET(jsonRequest("/api/recipes", "GET"));

    expect(response.status).toBe(200);
    expect(requireEditor).not.toHaveBeenCalled();
  });
});

describe("POST /api/recipes", () => {
  it("whenPost_givenEditorAndValidBody_then201WithCreatedRecipe", async () => {
    service.createRecipe.mockResolvedValue(DETAIL);

    const response = await collection.POST(jsonRequest("/api/recipes", "POST", recipeRequest()));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual(DETAIL);
    expect(service.createRecipe).toHaveBeenCalledWith(expect.objectContaining({ title: "Crema de calabaza" }));
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenPost_givenNoEditor_then401WithoutCallingService", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await collection.POST(jsonRequest("/api/recipes", "POST", recipeRequest()));

    expect(response.status).toBe(401);
    expect(service.createRecipe).not.toHaveBeenCalled();
    expect(invalidateRecipe).not.toHaveBeenCalled();
  });

  it("whenPost_givenMalformedJson_then400", async () => {
    const response = await collection.POST(rawRequest("/api/recipes", "POST", "{roto"));

    expect(response.status).toBe(400);
    expect(service.createRecipe).not.toHaveBeenCalled();
  });

  it("whenPost_givenInvalidRecipe_then400", async () => {
    const response = await collection.POST(jsonRequest("/api/recipes", "POST", { title: "" }));

    expect(response.status).toBe(400);
    expect(service.createRecipe).not.toHaveBeenCalled();
  });
});

describe("POST /api/recipes step ingredients", () => {
  it("whenPost_givenUnknownIngredientPosition_then400OnStepsField", async () => {
    const body = recipeRequest({ steps: [{ ...stepRequest(1), ingredientPositions: [2] }] });

    const response = await collection.POST(jsonRequest("/api/recipes", "POST", body));

    expect(response.status).toBe(400);
    expect((await response.json()).error.details.fieldErrors.steps).toHaveLength(1);
    expect(service.createRecipe).not.toHaveBeenCalled();
  });
});

describe("GET /api/recipes/[id]", () => {
  it("whenGet_givenExistingId_then200", async () => {
    service.getRecipeById.mockResolvedValue(DETAIL);

    const response = await item.GET(jsonRequest(`/api/recipes/${RECIPE_ID}`, "GET"), recipeContext(RECIPE_ID));

    expect(response.status).toBe(200);
    expect(service.getRecipeById).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenGet_givenNonUuidId_then404WithoutCallingService", async () => {
    const response = await item.GET(jsonRequest("/api/recipes/abc", "GET"), recipeContext("abc"));

    expect(response.status).toBe(404);
    expect(service.getRecipeById).not.toHaveBeenCalled();
  });

  it("whenGet_givenMissingRecipe_then404", async () => {
    service.getRecipeById.mockRejectedValue(new NotFoundError("Receta no encontrada"));

    const response = await item.GET(jsonRequest(`/api/recipes/${RECIPE_ID}`, "GET"), recipeContext(RECIPE_ID));

    expect(response.status).toBe(404);
  });
});

describe("PUT /api/recipes/[id]", () => {
  it("whenPut_givenEditorAndValidBody_then200", async () => {
    service.updateRecipe.mockResolvedValue(DETAIL);

    const response = await item.PUT(
      jsonRequest(`/api/recipes/${RECIPE_ID}`, "PUT", recipeRequest()),
      recipeContext(RECIPE_ID),
    );

    expect(response.status).toBe(200);
    expect(service.updateRecipe).toHaveBeenCalledWith(RECIPE_ID, expect.objectContaining({ difficultyId: 1 }));
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenPut_givenNoEditor_then401", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await item.PUT(
      jsonRequest(`/api/recipes/${RECIPE_ID}`, "PUT", recipeRequest()),
      recipeContext(RECIPE_ID),
    );

    expect(response.status).toBe(401);
    expect(service.updateRecipe).not.toHaveBeenCalled();
  });
});

describe("DELETE /api/recipes/[id]", () => {
  it("whenDelete_givenEditor_then204WithoutBody", async () => {
    service.deleteRecipe.mockResolvedValue(undefined);

    const response = await item.DELETE(jsonRequest(`/api/recipes/${RECIPE_ID}`, "DELETE"), recipeContext(RECIPE_ID));

    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
    expect(service.deleteRecipe).toHaveBeenCalledWith(RECIPE_ID);
    expect(invalidateRecipe).toHaveBeenCalledWith(RECIPE_ID);
  });

  it("whenDelete_givenNoEditor_then401WithoutDeleting", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await item.DELETE(jsonRequest(`/api/recipes/${RECIPE_ID}`, "DELETE"), recipeContext(RECIPE_ID));

    expect(response.status).toBe(401);
    expect(service.deleteRecipe).not.toHaveBeenCalled();
  });

  it("whenDelete_givenMissingRecipe_then404", async () => {
    service.deleteRecipe.mockRejectedValue(new NotFoundError("Receta no encontrada"));

    const response = await item.DELETE(jsonRequest(`/api/recipes/${RECIPE_ID}`, "DELETE"), recipeContext(RECIPE_ID));

    expect(response.status).toBe(404);
    expect(invalidateRecipe).not.toHaveBeenCalled();
  });
});
