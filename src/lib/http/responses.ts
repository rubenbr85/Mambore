import { NextResponse } from "next/server";
import { ZodError, z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { UnauthorizedError } from "@/lib/auth/require-editor";
import { NotFoundError, ValidationError } from "@/lib/http/errors";
import type { ApiErrorBody, ApiErrorCode } from "@/types/recipe";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Lee el cuerpo JSON. Un JSON mal formado es un error de validación (400). */
export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError("El cuerpo de la petición no es JSON válido");
  }
}

/** Un id que no es UUID no puede existir: se trata como no encontrado. */
export function assertUuid(id: string, message: string): void {
  if (!UUID_PATTERN.test(id)) {
    throw new NotFoundError(message);
  }
}

export function errorResponse(status: number, code: ApiErrorCode, message: string, details?: unknown) {
  const body: ApiErrorBody = { error: { code, message } };
  if (details !== undefined) {
    body.error.details = details;
  }
  return NextResponse.json(body, { status });
}

function isForeignKeyError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003";
}

/** Traduce cualquier error lanzado por validación, auth o servicios a una respuesta JSON. */
export function toErrorResponse(error: unknown) {
  if (error instanceof ZodError) {
    return errorResponse(400, "VALIDATION_ERROR", "Datos no válidos", z.flattenError(error));
  }
  if (error instanceof ValidationError) {
    return errorResponse(400, "VALIDATION_ERROR", error.message, error.details);
  }
  if (isForeignKeyError(error)) {
    return errorResponse(400, "VALIDATION_ERROR", "La dificultad indicada no existe");
  }
  if (error instanceof UnauthorizedError) {
    return errorResponse(401, "UNAUTHORIZED", error.message);
  }
  if (error instanceof NotFoundError) {
    return errorResponse(404, "NOT_FOUND", error.message);
  }
  console.error("Error no controlado en la API", error);
  return errorResponse(500, "INTERNAL_ERROR", "Error interno del servidor");
}
