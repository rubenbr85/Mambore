"use client";

import { useState } from "react";
import { IconCheck } from "@/components/icons";
import type { IngredientDto } from "@/types/recipe";

/** Lista de ingredientes que se puede ir marcando al prepararlos (solo en este dispositivo). */
export function IngredientList({ ingredients }: { ingredients: IngredientDto[] }) {
  const [checked, setChecked] = useState<string[]>([]);

  if (ingredients.length === 0) {
    return <p className="text-muted">Esta receta no tiene ingredientes anotados.</p>;
  }

  const toggle = (id: string) =>
    setChecked((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  return (
    <ul className="flex flex-col">
      {ingredients.map((ingredient) => {
        const done = checked.includes(ingredient.id);
        return (
          <li key={ingredient.id} className="border-b border-line last:border-b-0">
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => toggle(ingredient.id)}
              className="flex min-h-14 w-full items-center gap-4 py-3 text-left"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                  done ? "border-sage bg-sage text-surface" : "border-line"
                }`}
              >
                {done && <IconCheck size={16} strokeWidth={3} />}
              </span>
              <span className={`text-lg ${done ? "text-muted line-through decoration-1" : ""}`}>
                {ingredient.rawText}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
