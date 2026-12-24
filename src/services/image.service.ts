import "server-only";
import { randomUUID } from "node:crypto";
import { del, put } from "@vercel/blob";
import { ValidationError } from "@/lib/http/errors";
import { detectImageType } from "@/lib/image-type";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const FOLDER = "recipes";
const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

/** Guarda la foto en Vercel Blob y devuelve su URL pública. */
export async function uploadRecipeImage(file: File): Promise<string> {
  assertImageSize(file.size);
  const bytes = await file.arrayBuffer();
  const type = detectImageType(new Uint8Array(bytes));
  if (!type) {
    throw new ValidationError("La foto debe ser JPEG, PNG o WebP");
  }
  const blob = await put(`${FOLDER}/${randomUUID()}.${type.extension}`, bytes, {
    access: "public",
    contentType: type.contentType,
  });
  return blob.url;
}

function assertImageSize(size: number): void {
  if (size === 0) {
    throw new ValidationError("La foto está vacía");
  }
  if (size > MAX_IMAGE_BYTES) {
    throw new ValidationError("La foto no puede superar los 4 MB");
  }
}

function isOwnImage(url: string): boolean {
  if (!URL.canParse(url)) {
    return false;
  }
  const { hostname, pathname } = new URL(url);
  return hostname.endsWith(BLOB_HOST_SUFFIX) && pathname.startsWith(`/${FOLDER}/`);
}

/**
 * Borra una foto subida por la app; las URLs externas se ignoran. Si Blob falla
 * solo se registra: la receta ya está guardada y como mucho sobra un fichero.
 */
export async function deleteRecipeImage(url: string | null): Promise<void> {
  if (!url || !isOwnImage(url)) {
    return;
  }
  try {
    await del(url);
  } catch (error) {
    console.error("No se ha podido borrar la foto de Blob", url, error);
  }
}
