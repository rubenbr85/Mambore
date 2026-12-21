import "server-only";
import { prisma } from "@/lib/prisma";

/** Escapa los comodines de LIKE (\, % y _) para buscar el texto literal. */
export function escapeLikePattern(term: string): string {
  return term.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Patrón "contiene" para LIKE a partir del texto del usuario. */
export function buildContainsPattern(term: string): string {
  return `%${escapeLikePattern(term)}%`;
}

/**
 * Ids de recetas cuyo título, descripción o ingredientes contienen el texto,
 * sin distinguir mayúsculas ni tildes (extensión unaccent).
 */
export async function findRecipeIdsMatching(term: string): Promise<string[]> {
  const pattern = buildContainsPattern(term);
  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT DISTINCT r.id::text AS id
    FROM recipes r
    LEFT JOIN ingredients i ON i.recipe_id = r.id
    WHERE unaccent(lower(r.title)) LIKE unaccent(lower(${pattern}))
       OR unaccent(lower(r.description)) LIKE unaccent(lower(${pattern}))
       OR unaccent(lower(i.raw_text)) LIKE unaccent(lower(${pattern}))
       OR unaccent(lower(coalesce(i.normalized, ''))) LIKE unaccent(lower(${pattern}))
  `;
  return rows.map((row) => row.id);
}
