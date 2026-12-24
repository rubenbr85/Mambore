// Llamadas del navegador a la API de escritura. Sin estado global: cada
// formulario gestiona su propio loading/error con el resultado.
import type { CreateRecipeRequest } from "@/lib/validation/recipe.schema";
import type { ApiErrorBody, RecipeDetail } from "@/types/recipe";

/** Errores por campo tal y como los devuelve la API (z.flattenError). */
export type FieldErrors = {
  title?: string[];
  description?: string[];
  imageUrl?: string[];
  referenceUrl?: string[];
  difficultyId?: string[];
  totalTimeMinutes?: string[];
  ingredients?: string[];
  steps?: string[];
};

export type SaveRecipeResult =
  | { ok: true; recipe: RecipeDetail }
  | { ok: false; message: string; fieldErrors: FieldErrors };

export type UploadImageResult = { ok: true; url: string } | { ok: false; message: string };

export type DeleteRecipeResult = { ok: true } | { ok: false; message: string };

const NETWORK_ERROR = "No hay conexión con el servidor. Revisa tu conexión y vuelve a intentarlo.";

/** Extrae mensaje y errores por campo de una respuesta de error de la API. */
export async function readApiError(response: Response): Promise<{ message: string; fieldErrors: FieldErrors }> {
  const body = (await response.json().catch(() => null)) as ApiErrorBody | null;
  const message = body?.error?.message ?? `Error ${response.status}`;
  const details = body?.error?.details as { fieldErrors?: FieldErrors } | undefined;
  return { message, fieldErrors: details?.fieldErrors ?? {} };
}

/** Crea (sin id) o reemplaza (con id) una receta. */
export async function saveRecipe(payload: CreateRecipeRequest, id?: string): Promise<SaveRecipeResult> {
  const url = id ? `/api/recipes/${id}` : "/api/recipes";
  try {
    const response = await fetch(url, {
      method: id ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      return { ok: false, ...(await readApiError(response)) };
    }
    return { ok: true, recipe: (await response.json()) as RecipeDetail };
  } catch {
    return { ok: false, message: NETWORK_ERROR, fieldErrors: {} };
  }
}

/** Sube la foto y devuelve la URL que debe guardarse en la receta. */
export async function uploadImage(file: File): Promise<UploadImageResult> {
  const body = new FormData();
  body.append("file", file);
  try {
    const response = await fetch("/api/images", { method: "POST", body });
    if (!response.ok) {
      return { ok: false, message: (await readApiError(response)).message };
    }
    const { url } = (await response.json()) as { url: string };
    return { ok: true, url };
  } catch {
    return { ok: false, message: NETWORK_ERROR };
  }
}

export async function deleteRecipe(id: string): Promise<DeleteRecipeResult> {
  try {
    const response = await fetch(`/api/recipes/${id}`, { method: "DELETE" });
    if (!response.ok) {
      return { ok: false, message: (await readApiError(response)).message };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: NETWORK_ERROR };
  }
}
