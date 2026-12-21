import "server-only";
import { revalidateTag } from "next/cache";
import { RECIPES_TAG, recipeTag } from "@/lib/data/tags";

// expire: 0 → la siguiente lectura no recibe datos viejos (el editor ve su cambio al guardar).
const IMMEDIATE = { expire: 0 };

/** Invalida el listado y, si se indica, el detalle de una receta. */
export function invalidateRecipe(id?: string): void {
  revalidateTag(RECIPES_TAG, IMMEDIATE);
  if (id) {
    revalidateTag(recipeTag(id), IMMEDIATE);
  }
}
