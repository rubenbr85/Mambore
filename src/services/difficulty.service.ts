import "server-only";
import { prisma } from "@/lib/prisma";
import { toDifficultyDto } from "@/services/recipe.mapper";
import type { DifficultyDto } from "@/types/recipe";

/** Dificultades de la tabla maestra, en su orden de presentación. */
export async function listDifficulties(): Promise<DifficultyDto[]> {
  const rows = await prisma.difficulty.findMany({
    select: { id: true, code: true, name: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map(toDifficultyDto);
}
