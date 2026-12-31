// Estado del formulario de receta y conversión a/desde la API. Funciones puras.
// En el formulario todo es texto (inputs); el payload lleva números o null.
import type { CreateRecipeRequest } from "@/lib/validation/recipe.schema";
import type { IngredientDto, RecipeDetail, StepDto } from "@/types/recipe";

export type IngredientFormItem = { key: string; rawText: string; normalized: string };

export type StepFormItem = {
  key: string;
  description: string;
  jar: string;
  blade: string;
  speed: string;
  temperature: string;
  power: string;
  minutes: string;
  seconds: string;
  /** `key` de los ingredientes del paso: siguen valiendo aunque se reordene la lista. */
  ingredientKeys: string[];
};

export type RecipeFormState = {
  title: string;
  description: string;
  imageUrl: string;
  referenceUrl: string;
  difficultyId: string;
  totalTimeMinutes: string;
  ingredients: IngredientFormItem[];
  steps: StepFormItem[];
};

// El estado inicial se crea en el servidor y las filas añadidas, en el navegador. Cada uno
// tiene su contador, así que el prefijo evita que dos ingredientes compartan clave.
const KEY_PREFIX = typeof window === "undefined" ? "s" : "c";

let keyCounter = 0;

/** Clave estable para listas editables de React. */
export function newKey(): string {
  keyCounter += 1;
  return `${KEY_PREFIX}${keyCounter}`;
}

export function emptyIngredient(): IngredientFormItem {
  return { key: newKey(), rawText: "", normalized: "" };
}

export function emptyStep(): StepFormItem {
  return {
    key: newKey(),
    description: "",
    jar: "",
    blade: "",
    speed: "",
    temperature: "",
    power: "",
    minutes: "",
    seconds: "",
    ingredientKeys: [],
  };
}

export function emptyFormState(defaultDifficultyId: number | null): RecipeFormState {
  return {
    title: "",
    description: "",
    imageUrl: "",
    referenceUrl: "",
    difficultyId: defaultDifficultyId === null ? "" : String(defaultDifficultyId),
    totalTimeMinutes: "",
    ingredients: [emptyIngredient()],
    steps: [emptyStep()],
  };
}

/** Texto → entero, o null si está vacío o no es número. */
export function parseOptionalInt(value: string): number | null {
  const trimmed = value.trim();
  if (trimmed === "") {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? Math.trunc(parsed) : null;
}

/** Minutos y segundos del formulario → segundos totales, o null si ambos vacíos. */
export function toTotalSeconds(minutes: string, seconds: string): number | null {
  const min = parseOptionalInt(minutes);
  const sec = parseOptionalInt(seconds);
  if (min === null && sec === null) {
    return null;
  }
  return (min ?? 0) * 60 + (sec ?? 0);
}

function textOrNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/** Ingredientes con texto: los únicos que se guardan y se pueden relacionar con un paso. */
export function writtenIngredients(items: IngredientFormItem[]): IngredientFormItem[] {
  return items.filter((item) => item.rawText.trim() !== "");
}

/** Marca o desmarca un ingrediente en un paso. */
export function toggleIngredientKey(keys: string[], key: string): string[] {
  return keys.includes(key) ? keys.filter((item) => item !== key) : [...keys, key];
}

/** Posiciones (1..n) de los ingredientes del paso; los borrados o vacíos ya no están en la lista. */
function toIngredientPositions(step: StepFormItem, ingredients: IngredientFormItem[]): number[] {
  return ingredients.flatMap((item, index) => (step.ingredientKeys.includes(item.key) ? [index + 1] : []));
}

function toStepPayload(step: StepFormItem, index: number, ingredients: IngredientFormItem[]) {
  return {
    stepNumber: index + 1,
    description: step.description.trim(),
    jar: textOrNull(step.jar),
    blade: textOrNull(step.blade),
    speed: parseOptionalInt(step.speed),
    temperature: parseOptionalInt(step.temperature),
    power: parseOptionalInt(step.power),
    timeSeconds: toTotalSeconds(step.minutes, step.seconds),
    ingredientPositions: toIngredientPositions(step, ingredients),
  };
}

/**
 * Estado del formulario → cuerpo de POST/PUT. Ingredientes vacíos se
 * descartan; los pasos se numeran por su orden en la lista.
 */
export function toRecipePayload(state: RecipeFormState): CreateRecipeRequest {
  const ingredients = writtenIngredients(state.ingredients);
  return {
    title: state.title.trim(),
    description: state.description.trim(),
    imageUrl: textOrNull(state.imageUrl),
    referenceUrl: textOrNull(state.referenceUrl),
    difficultyId: parseOptionalInt(state.difficultyId) ?? 0,
    totalTimeMinutes: parseOptionalInt(state.totalTimeMinutes) ?? 0,
    ingredients: ingredients.map((item) => ({
      rawText: item.rawText.trim(),
      normalized: textOrNull(item.normalized),
    })),
    steps: state.steps.map((step, index) => toStepPayload(step, index, ingredients)),
  };
}

function numberText(value: number | null): string {
  return value === null ? "" : String(value);
}

function toIngredientFormItem(ingredient: IngredientDto): IngredientFormItem {
  return { key: newKey(), rawText: ingredient.rawText, normalized: ingredient.normalized ?? "" };
}

/** `items` son los ingredientes de la receta ya convertidos, en el mismo orden que `ingredients`. */
function toIngredientKeys(step: StepDto, ingredients: IngredientDto[], items: IngredientFormItem[]): string[] {
  const isUsed = (id: string) => step.ingredients.some((ingredient) => ingredient.id === id);
  return items.filter((_, index) => isUsed(ingredients[index].id)).map((item) => item.key);
}

function toStepFormItem(step: StepDto, ingredientKeys: string[]): StepFormItem {
  const time = step.timeSeconds;
  return {
    key: newKey(),
    description: step.description,
    jar: step.jar ?? "",
    blade: step.blade ?? "",
    speed: numberText(step.speed),
    temperature: numberText(step.temperature),
    power: numberText(step.power),
    minutes: time === null ? "" : String(Math.floor(time / 60)),
    seconds: time === null ? "" : String(time % 60),
    ingredientKeys,
  };
}

/** Receta de la API → estado editable del formulario. */
export function toFormState(detail: RecipeDetail): RecipeFormState {
  const ingredients = detail.ingredients.map(toIngredientFormItem);
  return {
    title: detail.title,
    description: detail.description,
    imageUrl: detail.imageUrl ?? "",
    referenceUrl: detail.referenceUrl ?? "",
    difficultyId: String(detail.difficulty.id),
    totalTimeMinutes: String(detail.totalTimeMinutes),
    ingredients,
    steps: detail.steps.map((step) => toStepFormItem(step, toIngredientKeys(step, detail.ingredients, ingredients))),
  };
}

/** Índice destino al mover arriba (-1) o abajo (+1), o null si se sale de la lista. */
export function moveTarget(length: number, index: number, offset: -1 | 1): number | null {
  const target = index + offset;
  return target < 0 || target >= length ? null : target;
}

/** Mueve un ingrediente una posición. Devuelve una lista nueva (o la misma si no se puede). */
export function moveIngredient(items: IngredientFormItem[], index: number, offset: -1 | 1): IngredientFormItem[] {
  const target = moveTarget(items.length, index, offset);
  if (target === null) {
    return items;
  }
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}

/** Mueve un paso una posición. Devuelve una lista nueva (o la misma si no se puede). */
export function moveStep(items: StepFormItem[], index: number, offset: -1 | 1): StepFormItem[] {
  const target = moveTarget(items.length, index, offset);
  if (target === null) {
    return items;
  }
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
