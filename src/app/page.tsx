import Link from "next/link";
import { Suspense } from "react";
import { FilterChips } from "@/components/FilterChips";
import { IconPlus } from "@/components/icons";
import { RecipeCard } from "@/components/RecipeCard";
import { RecipeGridSkeleton } from "@/components/RecipeGridSkeleton";
import { SearchBar } from "@/components/SearchBar";
import { isEditor } from "@/lib/auth/session";
import { getDifficulties, getRecipeList } from "@/lib/data/recipes";
import { hasActiveFilters, parseHomeFilters, type HomeFilters } from "@/lib/search-params";

type HomeProps = { searchParams: Promise<{ q?: string; difficultyId?: string; maxTime?: string }> };

export default function Home({ searchParams }: HomeProps) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 pt-4 md:px-8">
      <h1 className="font-display text-[2.25rem] leading-[1.05] font-bold tracking-tight text-balance md:text-5xl">
        ¿Qué cocinamos hoy?
      </h1>
      <Suspense fallback={<RecipeGridSkeleton withControls />}>
        <HomeContent searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={null}>
        <NewRecipeButton />
      </Suspense>
    </main>
  );
}

async function HomeContent({ searchParams }: HomeProps) {
  const filters = parseHomeFilters(await searchParams);
  const [difficulties, recipes] = await Promise.all([
    getDifficulties(),
    getRecipeList({
      q: filters.q || undefined,
      difficultyId: filters.difficultyId ?? undefined,
      maxTime: filters.maxTime ?? undefined,
    }),
  ]);

  return (
    <>
      <div className="sticky top-0 z-20 -mx-5 flex flex-col gap-3 bg-cream/95 px-5 py-2 backdrop-blur md:static md:mx-0 md:bg-transparent md:px-0 md:backdrop-blur-none">
        <SearchBar filters={filters} />
        <FilterChips filters={filters} difficulties={difficulties} />
      </div>
      {recipes.length === 0 ? (
        <EmptyState filters={filters} />
      ) : (
        <ul className="grid grid-cols-1 gap-x-6 gap-y-9 pb-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe, index) => (
            <li key={recipe.id}>
              <RecipeCard recipe={recipe} priority={index < 2} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function EmptyState({ filters }: { filters: HomeFilters }) {
  const filtered = hasActiveFilters(filters);
  return (
    <div className="flex flex-col items-start gap-3 rounded-[28px] bg-surface-sunk p-8">
      <p className="font-display text-2xl font-semibold">
        {filtered ? "Ninguna receta coincide" : "Aún no hay recetas"}
      </p>
      <p className="max-w-prose text-muted">
        {filtered
          ? "Prueba con otra palabra o quita algún filtro."
          : "Cuando alguien añada la primera receta aparecerá aquí."}
      </p>
      {filtered && (
        <Link href="/" className="mt-2 font-semibold text-terracotta underline underline-offset-4">
          Quitar búsqueda y filtros
        </Link>
      )}
    </div>
  );
}

/** Botón flotante para editores (en móvil también está en la barra inferior). */
async function NewRecipeButton() {
  if (!(await isEditor())) {
    return null;
  }
  return (
    <Link
      href="/recipes/new"
      aria-label="Nueva receta"
      className="fixed right-6 bottom-8 z-30 hidden h-16 items-center gap-2 rounded-full bg-terracotta px-6 text-lg font-semibold text-on-terracotta shadow-lg shadow-terracotta/30 active:scale-[0.97] md:flex"
    >
      <IconPlus />
      Nueva receta
    </Link>
  );
}
