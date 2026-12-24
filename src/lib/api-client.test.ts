import { afterEach, describe, expect, it, vi } from "vitest";
import { deleteRecipe, readApiError, saveRecipe, uploadImage } from "@/lib/api-client";
import { OWN_IMAGE_URL, imageFile, recipeRequest } from "../../test/factories";

const fetchMock = vi.fn();
vi.stubGlobal("fetch", fetchMock);

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

afterEach(() => {
  fetchMock.mockReset();
});

describe("saveRecipe", () => {
  it("whenSave_givenNoId_thenPostsToCollectionAndReturnsRecipe", async () => {
    // Given
    fetchMock.mockResolvedValue(jsonResponse(201, { id: "r1" }));
    // When
    const result = await saveRecipe(recipeRequest());
    // Then
    expect(result).toEqual({ ok: true, recipe: { id: "r1" } });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/recipes");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body).title).toBe("Crema de calabaza");
  });

  it("whenSave_givenId_thenPutsToRecipe", async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { id: "r1" }));

    await saveRecipe(recipeRequest(), "r1");

    expect(fetchMock.mock.calls[0][0]).toBe("/api/recipes/r1");
    expect(fetchMock.mock.calls[0][1].method).toBe("PUT");
  });

  it("whenSave_givenValidationError_thenMessageAndFieldErrors", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(400, {
        error: { code: "VALIDATION_ERROR", message: "Datos no válidos", details: { fieldErrors: { title: ["Obligatorio"] } } },
      }),
    );

    const result = await saveRecipe(recipeRequest());

    expect(result).toEqual({ ok: false, message: "Datos no válidos", fieldErrors: { title: ["Obligatorio"] } });
  });

  it("whenSave_givenUnauthorized_thenApiMessage", async () => {
    fetchMock.mockResolvedValue(jsonResponse(401, { error: { code: "UNAUTHORIZED", message: "Necesitas iniciar sesión" } }));

    const result = await saveRecipe(recipeRequest());

    expect(result).toEqual({ ok: false, message: "Necesitas iniciar sesión", fieldErrors: {} });
  });

  it("whenSave_givenNetworkFailure_thenConnectionMessage", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const result = await saveRecipe(recipeRequest());

    expect(result.ok).toBe(false);
    expect(result.ok === false && result.message).toContain("conexión");
  });
});

describe("deleteRecipe", () => {
  it("whenDelete_givenSuccess_thenOk", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await deleteRecipe("r1");

    expect(result).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith("/api/recipes/r1", { method: "DELETE" });
  });

  it("whenDelete_givenNotFound_thenMessage", async () => {
    fetchMock.mockResolvedValue(jsonResponse(404, { error: { code: "NOT_FOUND", message: "Receta no encontrada" } }));

    expect(await deleteRecipe("r1")).toEqual({ ok: false, message: "Receta no encontrada" });
  });

  it("whenDelete_givenNetworkFailure_thenConnectionMessage", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const result = await deleteRecipe("r1");

    expect(result.ok === false && result.message).toContain("conexión");
  });
});

describe("uploadImage", () => {
  it("whenUpload_givenSuccess_thenSendsFileAndReturnsUrl", async () => {
    fetchMock.mockResolvedValue(jsonResponse(201, { url: OWN_IMAGE_URL }));

    const result = await uploadImage(imageFile());

    expect(result).toEqual({ ok: true, url: OWN_IMAGE_URL });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/images");
    expect(init.method).toBe("POST");
    expect(init.body.get("file").name).toBe("foto.jpg");
  });

  it("whenUpload_givenApiError_thenMessage", async () => {
    fetchMock.mockResolvedValue(jsonResponse(400, { error: { code: "VALIDATION_ERROR", message: "La foto está vacía" } }));

    expect(await uploadImage(imageFile())).toEqual({ ok: false, message: "La foto está vacía" });
  });

  it("whenUpload_givenNetworkFailure_thenConnectionMessage", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));

    const result = await uploadImage(imageFile());

    expect(result.ok === false && result.message).toContain("conexión");
  });
});

describe("readApiError", () => {
  it("whenRead_givenNonJsonBody_thenStatusMessage", async () => {
    const result = await readApiError(new Response("<html>", { status: 502 }));

    expect(result).toEqual({ message: "Error 502", fieldErrors: {} });
  });
});
