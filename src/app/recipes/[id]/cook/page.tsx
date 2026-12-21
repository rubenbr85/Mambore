import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { StepViewer } from "@/components/StepViewer";
import { getRecipe } from "@/lib/data/recipes";

type Props = { params: Promise<{ id: string }> };

export default function CookPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="fixed inset-0 z-50 bg-cream" aria-busy="true" />}>
      <CookContent params={params} />
    </Suspense>
  );
}

async function CookContent({ params }: Props) {
  const { id } = await params;
  const recipe = await getRecipe(id);
  if (!recipe) {
    notFound();
  }
  if (recipe.steps.length === 0) {
    redirect(`/recipes/${id}`);
  }
  return <StepViewer recipeId={recipe.id} title={recipe.title} steps={recipe.steps} />;
}
