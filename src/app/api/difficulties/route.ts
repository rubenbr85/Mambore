import { NextResponse, connection } from "next/server";
import { toErrorResponse } from "@/lib/http/responses";
import { listDifficulties } from "@/services/difficulty.service";

/** GET /api/difficulties — tabla maestra para el selector de dificultad. Público. */
export async function GET() {
  // Con Cache Components un GET sin datos de la request se prerenderizaría en el build.
  // Fuera del try: connection() interrumpe el prerender lanzando una señal interna.
  await connection();
  try {
    return NextResponse.json(await listDifficulties());
  } catch (error) {
    return toErrorResponse(error);
  }
}
