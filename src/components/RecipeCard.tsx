import Link from "next/link";
import { DifficultyBadge } from "@/components/DifficultyBadge";
import { IconClock } from "@/components/icons";
import { RecipeImage } from "@/components/RecipeImage";
import { formatMinutes } from "@/lib/format";
import type { RecipeListItem } from "@/types/recipe";

/** Foto protagonista y texto debajo, sin caja: el contenido manda. */
export function RecipeCard({ recipe, priority = false }: { recipe: RecipeListItem; priority?: boolean }) {
  return (
    <Link
      href={`/recipes/${recipe.id}`}
      className="group flex flex-col gap-3 rounded-[28px] outline-offset-4 active:scale-[0.98] motion-safe:transition-transform"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-surface-sunk">
        <RecipeImage
          src={recipe.imageUrl}
          alt=""
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          priority={priority}
        />
      </div>
      <div className="flex flex-col gap-1 px-1">
        <h2 className="font-display text-xl font-semibold leading-tight tracking-tight text-pretty">
          {recipe.title}
        </h2>
        <div className="flex items-center gap-4 text-[0.95rem]">
          <DifficultyBadge difficulty={recipe.difficulty} />
          <span className="inline-flex items-center gap-1.5 text-muted">
            <IconClock size={18} />
            {formatMinutes(recipe.totalTimeMinutes)}
          </span>
        </div>
      </div>
    </Link>
  );
}
