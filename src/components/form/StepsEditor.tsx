"use client";

import { IconChevronDown, IconChevronUp, IconPlus, IconTrash } from "@/components/icons";
import { Field, FieldError, FormSection, TextArea, TextInput } from "@/components/form/fields";
import { NumberStepper } from "@/components/form/NumberStepper";
import { StepIngredientsPicker } from "@/components/form/StepIngredientsPicker";
import { emptyStep, moveStep, type IngredientFormItem, type StepFormItem } from "@/lib/recipe-form";

type Props = {
  items: StepFormItem[];
  ingredients: IngredientFormItem[];
  errors?: string[];
  onChange: (items: StepFormItem[]) => void;
};

type StepCardProps = {
  step: StepFormItem;
  ingredients: IngredientFormItem[];
  index: number;
  total: number;
  onUpdate: (patch: Partial<StepFormItem>) => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
};

const ICON_BUTTON = "flex h-11 w-11 items-center justify-center rounded-full text-muted active:bg-surface disabled:opacity-30";

function StepCardHeader({ index, total, onMove, onRemove }: Omit<StepCardProps, "step" | "ingredients" | "onUpdate">) {
  return (
    <div className="flex items-center gap-1">
      <span className="font-display text-4xl font-extrabold text-terracotta tabular-nums">{index + 1}</span>
      <span className="flex-1" />
      <button type="button" aria-label={`Subir paso ${index + 1}`} className={ICON_BUTTON} disabled={index === 0} onClick={() => onMove(-1)}>
        <IconChevronUp size={20} />
      </button>
      <button type="button" aria-label={`Bajar paso ${index + 1}`} className={ICON_BUTTON} disabled={index === total - 1} onClick={() => onMove(1)}>
        <IconChevronDown size={20} />
      </button>
      <button type="button" aria-label={`Eliminar paso ${index + 1}`} className={ICON_BUTTON} onClick={onRemove}>
        <IconTrash size={20} />
      </button>
    </div>
  );
}

function TimeFields({ step, onUpdate }: { step: StepFormItem; onUpdate: (patch: Partial<StepFormItem>) => void }) {
  const digits = (value: string) => value.replace(/[^0-9]/g, "");
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 font-semibold">Tiempo</legend>
      <div className="flex items-center gap-2">
        <label className="sr-only" htmlFor={`min-${step.key}`}>Minutos</label>
        <TextInput id={`min-${step.key}`} inputMode="numeric" value={step.minutes} onChange={(event) => onUpdate({ minutes: digits(event.target.value) })} placeholder="min" />
        <span className="text-2xl font-bold text-muted">:</span>
        <label className="sr-only" htmlFor={`sec-${step.key}`}>Segundos</label>
        <TextInput id={`sec-${step.key}`} inputMode="numeric" value={step.seconds} onChange={(event) => onUpdate({ seconds: digits(event.target.value) })} placeholder="seg" />
      </div>
    </fieldset>
  );
}

function StepCard({ step, ingredients, index, total, onUpdate, onMove, onRemove }: StepCardProps) {
  const id = (field: string) => `${field}-${step.key}`;
  return (
    <li className="flex flex-col gap-5 rounded-[28px] bg-surface-sunk p-5">
      <StepCardHeader index={index} total={total} onMove={onMove} onRemove={onRemove} />
      <Field id={id("description")} label="Qué hay que hacer">
        <TextArea id={id("description")} value={step.description} onChange={(event) => onUpdate({ description: event.target.value })} placeholder="Añade la cebolla y sofríe" />
      </Field>
      <StepIngredientsPicker ingredients={ingredients} selectedKeys={step.ingredientKeys} onChange={(ingredientKeys) => onUpdate({ ingredientKeys })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={id("jar")} label="Jarra">
          <TextInput id={id("jar")} value={step.jar} onChange={(event) => onUpdate({ jar: event.target.value })} placeholder="Principal" />
        </Field>
        <Field id={id("blade")} label="Cuchilla">
          <TextInput id={id("blade")} value={step.blade} onChange={(event) => onUpdate({ blade: event.target.value })} placeholder="Picadora" />
        </Field>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <NumberStepper id={id("speed")} label="Velocidad" value={step.speed} min={0} max={12} onChange={(speed) => onUpdate({ speed })} />
        <NumberStepper id={id("power")} label="Potencia" value={step.power} min={0} max={12} onChange={(power) => onUpdate({ power })} />
        <Field id={id("temperature")} label="Temperatura" hint="°C">
          <TextInput id={id("temperature")} inputMode="numeric" value={step.temperature} onChange={(event) => onUpdate({ temperature: event.target.value.replace(/[^0-9]/g, "") })} placeholder="100" />
        </Field>
        <TimeFields step={step} onUpdate={onUpdate} />
      </div>
    </li>
  );
}

/** Pasos en orden: el número de cada paso es su posición en la lista. */
export function StepsEditor({ items, ingredients, errors, onChange }: Props) {
  const update = (index: number, patch: Partial<StepFormItem>) =>
    onChange(items.map((item, position) => (position === index ? { ...item, ...patch } : item)));

  return (
    <FormSection title="Pasos">
      <ol className="flex flex-col gap-4">
        {items.map((step, index) => (
          <StepCard
            key={step.key}
            step={step}
            ingredients={ingredients}
            index={index}
            total={items.length}
            onUpdate={(patch) => update(index, patch)}
            onMove={(offset) => onChange(moveStep(items, index, offset))}
            onRemove={() => onChange(items.filter((_, position) => position !== index))}
          />
        ))}
      </ol>
      <FieldError id="steps-error" messages={errors} />
      <button
        type="button"
        onClick={() => onChange([...items, emptyStep()])}
        className="flex h-14 items-center justify-center gap-2 rounded-[28px] border-2 border-dashed border-line font-semibold text-terracotta"
      >
        <IconPlus size={20} />
        Añadir paso
      </button>
    </FormSection>
  );
}
