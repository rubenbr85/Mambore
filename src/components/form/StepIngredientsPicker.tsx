import { IconCheck } from "@/components/icons";
import { toggleIngredientKey, writtenIngredients, type IngredientFormItem } from "@/lib/recipe-form";

type Props = { ingredients: IngredientFormItem[]; selectedKeys: string[]; onChange: (keys: string[]) => void };

/** Elige qué ingredientes de la receta se usan en el paso. Opcional. */
export function StepIngredientsPicker({ ingredients, selectedKeys, onChange }: Props) {
  const available = writtenIngredients(ingredients);
  if (available.length === 0) {
    return null;
  }
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 font-semibold">
        Ingredientes del paso <span className="ml-1 font-normal text-muted">opcional</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {available.map((ingredient) => (
          <IngredientOption
            key={ingredient.key}
            text={ingredient.rawText}
            selected={selectedKeys.includes(ingredient.key)}
            onToggle={() => onChange(toggleIngredientKey(selectedKeys, ingredient.key))}
          />
        ))}
      </div>
    </fieldset>
  );
}

function IngredientOption({ text, selected, onToggle }: { text: string; selected: boolean; onToggle: () => void }) {
  return (
    <label
      className={`flex min-h-12 max-w-full cursor-pointer items-center gap-2 rounded-2xl border px-4 py-2 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-terracotta ${
        selected ? "border-terracotta bg-surface font-semibold text-terracotta" : "border-line text-muted"
      }`}
    >
      <input type="checkbox" checked={selected} onChange={onToggle} className="sr-only" />
      {selected && <IconCheck size={18} strokeWidth={3} />}
      <span className="min-w-0 break-words">{text}</span>
    </label>
  );
}
