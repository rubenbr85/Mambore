import { redirect } from "next/navigation";
import { Suspense } from "react";
import { RecipeForm } from "@/components/form/RecipeForm";
import { isEditor } from "@/lib/auth/session";
import { getDifficulties } from "@/lib/data/recipes";
import { emptyFormState } from "@/lib/recipe-form";

export const metadata = { title: "Nueva receta" };

export default function NewRecipePage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 pt-4 md:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight">Nueva receta</h1>
      <Suspense fallback={<p className="text-muted">Cargando…</p>}>
        <NewRecipeForm />
      </Suspense>
    </main>
  );
}

async function NewRecipeForm() {
  if (!(await isEditor())) {
    redirect("/login");
  }
  const difficulties = await getDifficulties();
  return <RecipeForm initial={emptyFormState(difficulties[0]?.id ?? null)} difficulties={difficulties} />;
}
