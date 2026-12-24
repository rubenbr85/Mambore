"use client";

import { useEffect, useState } from "react";
import { resizeImage } from "@/lib/resize-image";

type PendingPhoto = { file: File; previewUrl: string };

const UNREADABLE = "No se puede leer esta foto. Prueba con una en JPEG o PNG.";

/** Foto elegida y ya reducida, pendiente de subir al guardar la receta. */
export function useRecipePhoto() {
  const [pending, setPending] = useState<PendingPhoto | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Libera la vista previa anterior al cambiar de foto o salir del formulario.
  useEffect(() => {
    if (!pending) {
      return;
    }
    return () => URL.revokeObjectURL(pending.previewUrl);
  }, [pending]);

  async function pick(original: File) {
    setPreparing(true);
    setError(null);
    try {
      const file = await resizeImage(original);
      setPending({ file, previewUrl: URL.createObjectURL(file) });
    } catch {
      setError(UNREADABLE);
    } finally {
      setPreparing(false);
    }
  }

  function clear() {
    setPending(null);
    setError(null);
  }

  return { pending, preparing, error, pick, clear };
}
