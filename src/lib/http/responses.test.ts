import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { UnauthorizedError } from "@/lib/auth/require-editor";
import { NotFoundError, ValidationError } from "@/lib/http/errors";
import { assertUuid, errorResponse, parseJsonBody, toErrorResponse } from "@/lib/http/responses";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

function prismaError(code: string) {
  return new Prisma.PrismaClientKnownRequestError("error", { code, clientVersion: "7.10.1" });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseJsonBody", () => {
  it("whenParse_givenValidJson_thenReturnsObject", async () => {
    const request = new Request("http://x", { method: "POST", body: '{"a":1}' });
    expect(await parseJsonBody(request)).toEqual({ a: 1 });
  });

  it("whenParse_givenMalformedJson_thenThrowsValidationError", async () => {
    const request = new Request("http://x", { method: "POST", body: "{a:" });
    await expect(parseJsonBody(request)).rejects.toBeInstanceOf(ValidationError);
  });

  it("whenParse_givenEmptyBody_thenThrowsValidationError", async () => {
    const request = new Request("http://x", { method: "POST" });
    await expect(parseJsonBody(request)).rejects.toBeInstanceOf(ValidationError);
  });
});

describe("assertUuid", () => {
  it("whenAssert_givenValidUuid_thenDoesNotThrow", () => {
    expect(() => assertUuid("11111111-1111-4111-8111-111111111111", "x")).not.toThrow();
  });

  it.each(["123", "", "11111111-1111-4111-8111-11111111111z"])(
    "whenAssert_givenInvalidId%s_thenThrowsNotFoundWithMessage",
    (id) => {
      expect(() => assertUuid(id, "Receta no encontrada")).toThrow(new NotFoundError("Receta no encontrada"));
    },
  );
});

describe("errorResponse", () => {
  it("whenBuild_givenNoDetails_thenBodyWithoutDetails", async () => {
    const response = errorResponse(404, "NOT_FOUND", "No");
    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: { code: "NOT_FOUND", message: "No" } });
  });
});

describe("toErrorResponse", () => {
  it("whenMap_givenZodError_then400WithFieldDetails", async () => {
    // Given
    const result = z.object({ title: z.string() }).safeParse({});
    // When
    const response = toErrorResponse(result.error);
    // Then
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.error.code).toBe("VALIDATION_ERROR");
    expect(body.error.details.fieldErrors).toHaveProperty("title");
  });

  it("whenMap_givenValidationError_then400WithMessage", async () => {
    const response = toErrorResponse(new ValidationError("JSON roto"));
    expect(response.status).toBe(400);
    expect((await response.json()).error.message).toBe("JSON roto");
  });

  it("whenMap_givenForeignKeyError_then400UnknownDifficulty", async () => {
    const response = toErrorResponse(prismaError("P2003"));
    expect(response.status).toBe(400);
    expect((await response.json()).error.message).toBe("La dificultad indicada no existe");
  });

  it("whenMap_givenUnauthorized_then401", async () => {
    const response = toErrorResponse(new UnauthorizedError());
    expect(response.status).toBe(401);
    expect((await response.json()).error.code).toBe("UNAUTHORIZED");
  });

  it("whenMap_givenNotFound_then404WithMessage", async () => {
    const response = toErrorResponse(new NotFoundError("Paso no encontrado"));
    expect(response.status).toBe(404);
    expect((await response.json()).error).toEqual({ code: "NOT_FOUND", message: "Paso no encontrado" });
  });

  it("whenMap_givenOtherPrismaError_then500", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(toErrorResponse(prismaError("P2002")).status).toBe(500);
  });

  it("whenMap_givenUnexpectedError_then500GenericMessageAndLogs", async () => {
    // Given
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    // When
    const response = toErrorResponse(new Error("detalle interno"));
    // Then
    expect(response.status).toBe(500);
    expect((await response.json()).error).toEqual({
      code: "INTERNAL_ERROR",
      message: "Error interno del servidor",
    });
    expect(log).toHaveBeenCalled();
  });
});
