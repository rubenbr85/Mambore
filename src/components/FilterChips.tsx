"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { TIME_OPTIONS, buildHomeHref, toggleValue, type HomeFilters } from "@/lib/search-params";
import type { DifficultyDto } from "@/types/recipe";

type Props = { filters: HomeFilters; difficulties: DifficultyDto[] };

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`h-11 shrink-0 rounded-full border px-4 font-medium whitespace-nowrap active:scale-[0.97] motion-safe:transition-colors ${
        active ? "border-terracotta bg-terracotta text-on-terracotta" : "border-line bg-surface text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/** Filtros rápidos: dificultad (tabla maestra) y tiempo máximo. Desliza en horizontal en móvil. */
export function FilterChips({ filters, difficulties }: Props) {
  const router = useRouter();
  const apply = (next: HomeFilters) => router.replace(buildHomeHref(next), { scroll: false });

  return (
    <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      {difficulties.map((difficulty) => (
        <Chip
          key={difficulty.id}
          active={filters.difficultyId === difficulty.id}
          onClick={() => apply({ ...filters, difficultyId: toggleValue(filters.difficultyId, difficulty.id) })}
        >
          {difficulty.name}
        </Chip>
      ))}
      <span className="mx-1 w-px shrink-0 self-stretch bg-line" aria-hidden="true" />
      {TIME_OPTIONS.map((minutes) => (
        <Chip
          key={minutes}
          active={filters.maxTime === minutes}
          onClick={() => apply({ ...filters, maxTime: toggleValue(filters.maxTime, minutes) })}
        >
          Hasta {minutes} min
        </Chip>
      ))}
    </div>
  );
}
