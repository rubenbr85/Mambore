"use client";

import { IconChevronDown, IconChevronUp, IconClose, IconPlus } from "@/components/icons";
import { FieldError, FormSection, INPUT_CLASS } from "@/components/form/fields";
import { emptyIngredient, moveIngredient, type IngredientFormItem } from "@/lib/recipe-form";

type Props = { items: IngredientFormItem[]; errors?: string[]; onChange: (items: IngredientFormItem[]) => void };

const ICON_BUTTON = "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted active:bg-surface-sunk disabled:opacity-30";

/** Lista editable de ingredientes: una línea de texto libre por ingrediente. */
export function IngredientsEditor({ items, errors, onChange }: Props) {
  const update = (index: number, rawText: string) =>
    onChange(items.map((item, position) => (position === index ? { ...item, rawText } : item)));
  const remove = (index: number) => onChange(items.filter((_, position) => position !== index));

  return (
    <FormSection title="Ingredientes">
      <ul className="flex flex-col gap-2">
        {items.map((item, index) => (
          <li key={item.key} className="flex items-center gap-1">
            <label htmlFor={`ingredient-${item.key}`} className="sr-only">
              Ingrediente {index + 1}
            </label>
            <input
              id={`ingredient-${item.key}`}
              value={item.rawText}
              onChange={(event) => update(index, event.target.value)}
              placeholder="200 g de arroz"
              className={`h-14 flex-1 ${INPUT_CLASS}`}
            />
            <button type="button" aria-label={`Subir ingrediente ${index + 1}`} className={ICON_BUTTON} disabled={index === 0} onClick={() => onChange(moveIngredient(items, index, -1))}>
              <IconChevronUp size={20} />
            </button>
            <button type="button" aria-label={`Bajar ingrediente ${index + 1}`} className={ICON_BUTTON} disabled={index === items.length - 1} onClick={() => onChange(moveIngredient(items, index, 1))}>
              <IconChevronDown size={20} />
            </button>
            <button type="button" aria-label={`Quitar ingrediente ${index + 1}`} className={ICON_BUTTON} onClick={() => remove(index)}>
              <IconClose size={20} />
            </button>
          </li>
        ))}
      </ul>
      <FieldError id="ingredients-error" messages={errors} />
      <button
        type="button"
        onClick={() => onChange([...items, emptyIngredient()])}
        className="flex h-12 items-center gap-2 self-start rounded-full px-2 font-semibold text-terracotta"
      >
        <IconPlus size={20} />
        Añadir ingrediente
      </button>
    </FormSection>
  );
}
