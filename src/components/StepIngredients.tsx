import type { IngredientDto } from "@/types/recipe";

/** Ingredientes que hacen falta en el paso. Sin ingredientes relacionados no ocupa sitio. */
export function StepIngredients({ ingredients }: { ingredients: IngredientDto[] }) {
  if (ingredients.length === 0) {
    return null;
  }
  return (
    <section aria-label="Ingredientes de este paso" className="mt-3 flex flex-col gap-2">
      <h2 className="text-muted">Ingredientes de este paso</h2>
      <ul className="flex list-disc flex-col gap-1.5 pl-6 text-xl leading-snug marker:text-terracotta md:text-2xl">
        {ingredients.map((ingredient) => (
          <li key={ingredient.id} className="break-words">
            {ingredient.rawText}
          </li>
        ))}
      </ul>
    </section>
  );
}
