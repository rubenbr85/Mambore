import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { RecipeForm } from "@/components/form/RecipeForm";
import { isEditor } from "@/lib/auth/session";
import { getDifficulties, getRecipe } from "@/lib/data/recipes";
import { toFormState } from "@/lib/recipe-form";

export const metadata = { title: "Editar receta" };

type Props = { params: Promise<{ id: string }> };

export default function EditRecipePage({ params }: Props) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-4 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Editar receta</h1>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <EditRecipeForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditRecipeForm({ params }: Props) {
  if (!(await isEditor())) {
    redirect("/login");
  }
  const { id } = await params;
  const [recipe, difficulties] = await Promise.all([getRecipe(id), getDifficulties()]);
  if (!recipe) {
    notFound();
  }
  return <RecipeForm initial={toFormState(recipe)} difficulties={difficulties} recipeId={recipe.id} />;
}
