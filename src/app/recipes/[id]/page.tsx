import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { IconChevronLeft, IconClock, IconEdit, IconLink, IconPlay } from "@/components/icons";
import { IngredientList } from "@/components/IngredientList";
import { RecipeImage } from "@/components/RecipeImage";
import { ShareRecipeButton } from "@/components/ShareRecipeButton";
import { isEditor } from "@/lib/auth/session";
import { getRecipe } from "@/lib/data/recipes";
import { formatMinutes } from "@/lib/format";
import type { RecipeDetail } from "@/types/recipe";

type Props = { params: Promise<{ id: string }> };

export default function RecipePage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <RecipeContent params={params} />
    </Suspense>
  );
}

async function RecipeContent({ params }: Props) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) {
    notFound();
  }
  return (
    <main className="mx-auto w-full max-w-6xl pb-32 lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-8 lg:pb-12">
      <div className="relative aspect-[4/3] overflow-hidden bg-surface-sunk md:mx-8 md:rounded-[32px] lg:sticky lg:top-6 lg:mx-0 lg:self-start">
        <RecipeImage src={recipe.imageUrl} alt={recipe.title} sizes="(min-width: 1024px) 55vw, 100vw" priority />
        <BackLink />
      </div>
      <article className="flex flex-col gap-8 px-5 pt-6 md:px-8 lg:px-0 lg:pt-0">
        <RecipeHeader recipe={recipe} />
        <section aria-labelledby="ingredients-title" className="flex flex-col gap-2">
          <h2 id="ingredients-title" className="font-display text-2xl font-semibold">
            Ingredientes
          </h2>
          <IngredientList ingredients={recipe.ingredients} />
        </section>
        {recipe.referenceUrl && <ReferenceLink url={recipe.referenceUrl} />}
        <StartBar recipe={recipe} />
      </article>
    </main>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      aria-label="Volver a las recetas"
      className="absolute top-4 left-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface/90 text-ink shadow-md backdrop-blur"
    >
      <IconChevronLeft />
    </Link>
  );
}

function RecipeHeader({ recipe }: { recipe: RecipeDetail }) {
  return (
    <header className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-[2.1rem] leading-[1.05] font-bold tracking-tight text-balance md:text-5xl">
          {recipe.title}
        </h1>
        <div className="flex shrink-0 gap-2">
          <ShareRecipeButton title={recipe.title} />
          <Suspense fallback={null}>
            <EditLink id={recipe.id} />
          </Suspense>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-lg">
        <DifficultyBadge difficulty={recipe.difficulty} />
        <span className="inline-flex items-center gap-2 text-muted">
          <IconClock size={20} />
          {formatMinutes(recipe.totalTimeMinutes)}
        </span>
        <span className="text-muted">
          {recipe.steps.length} {recipe.steps.length === 1 ? "paso" : "pasos"}
        </span>
      </div>
      {recipe.description && <p className="max-w-prose text-lg text-pretty text-muted">{recipe.description}</p>}
    </header>
  );
}

async function EditLink({ id }: { id: string }) {
  if (!(await isEditor())) {
    return null;
  }
  return (
    <Link
      href={`/recipes/${id}/edit`}
      aria-label="Editar receta"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-ink"
    >
      <IconEdit />
    </Link>
  );
}

function ReferenceLink({ url }: { url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-2 self-start font-medium text-terracotta underline underline-offset-4"
    >
      <IconLink size={20} />
      Ver receta original
    </a>
  );
}

/** "Empezar receta": barra fija abajo en móvil/tablet, botón normal en iPad horizontal. */
function StartBar({ recipe }: { recipe: RecipeDetail }) {
  if (recipe.steps.length === 0) {
    return <p className="text-muted">Esta receta todavía no tiene pasos.</p>;
  }
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-20 bg-gradient-to-t from-cream via-cream to-cream/0 px-5 pt-6 md:px-8 lg:sticky lg:bottom-0 lg:bg-gradient-to-t lg:px-0 lg:pb-6">
      <Link
        href={`/recipes/${recipe.id}/cook`}
        className="flex h-16 w-full items-center justify-center gap-3 rounded-full bg-terracotta text-xl font-semibold text-on-terracotta shadow-lg shadow-terracotta/25 active:scale-[0.98] lg:max-w-sm"
      >
        <IconPlay size={22} />
        Empezar receta
      </Link>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl motion-safe:animate-pulse" aria-busy="true" aria-label="Cargando receta">
      <div className="aspect-[4/3] bg-surface-sunk md:mx-8 md:rounded-[32px] lg:w-1/2" />
      <div className="flex flex-col gap-4 px-5 pt-6 md:px-8">
        <div className="h-10 w-3/4 rounded-full bg-surface-sunk" />
        <div className="h-6 w-1/2 rounded-full bg-surface-sunk" />
      </div>
    </div>
  );
}
