"use client";

import { useState } from "react";
import { IconShare } from "@/components/icons";

export function ShareRecipeButton({ title }: { title: string }) {
  const [message, setMessage] = useState("");

  async function shareRecipe() {
    const url = new URL(window.location.pathname, window.location.origin).toString();

    if (navigator.share) {
      try {
        await navigator.share({ title, text: title, url });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }
        setMessage("No se pudo compartir la receta.");
      }
      return;
    }

    try {
      await navigator.clipboard.writeText(url);
      setMessage("Enlace copiado");
    } catch {
      setMessage("No se pudo copiar el enlace.");
    }
  }

  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={shareRecipe}
        aria-label="Compartir receta"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink"
      >
        <IconShare />
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {message}
      </span>
    </div>
  );
}
