// Etiquetas de caché compartidas por la capa de datos y la invalidación.
export const RECIPES_TAG = "recipes";

export function recipeTag(id: string): string {
  return `recipe:${id}`;
}
