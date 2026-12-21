"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { IconClose, IconSearch } from "@/components/icons";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { buildHomeHref, type HomeFilters } from "@/lib/search-params";

/** Buscador: escribe y la URL (?q=) se actualiza a los 300 ms. */
export function SearchBar({ filters }: { filters: HomeFilters }) {
  const router = useRouter();
  const [text, setText] = useState(filters.q);
  const debounced = useDebouncedValue(text, 300);
  const lastSent = useRef(filters.q);

  useEffect(() => {
    if (debounced.trim() === lastSent.current.trim()) {
      return;
    }
    lastSent.current = debounced;
    router.replace(buildHomeHref({ ...filters, q: debounced }), { scroll: false });
  }, [debounced, filters, router]);

  return (
    <div className="relative">
      <label htmlFor="recipe-search" className="sr-only">
        Buscar recetas
      </label>
      <IconSearch className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-muted" />
      <input
        id="recipe-search"
        type="search"
        inputMode="search"
        enterKeyHint="search"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Plato o ingrediente"
        className="h-14 w-full rounded-full border border-line bg-surface pr-14 pl-14 text-lg shadow-[0_1px_0_var(--line)] placeholder:text-muted focus:border-terracotta focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {text && (
        <button
          type="button"
          onClick={() => setText("")}
          aria-label="Borrar búsqueda"
          className="absolute top-1/2 right-2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted active:bg-surface-sunk"
        >
          <IconClose size={20} />
        </button>
      )}
    </div>
  );
}
