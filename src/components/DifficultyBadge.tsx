import type { DifficultyDto } from "@/types/recipe";

type Level = { bars: number; color: string };

/** Nivel visual por código de la tabla maestra (códigos desconocidos → 1 barra, neutro). */
export function difficultyLevel(code: string): Level {
  if (code === "EASY") {
    return { bars: 1, color: "text-sage" };
  }
  if (code === "MEDIUM") {
    return { bars: 2, color: "text-amber" };
  }
  if (code === "HARD") {
    return { bars: 3, color: "text-clay" };
  }
  return { bars: 1, color: "text-muted" };
}

/** Dificultad como tres barras crecientes (rellenas según el nivel) + nombre. */
export function DifficultyBadge({ difficulty }: { difficulty: DifficultyDto }) {
  const level = difficultyLevel(difficulty.code);
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${level.color}`}>
      <span className="flex items-end gap-[3px]" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            data-filled={bar <= level.bars}
            className="w-[5px] rounded-full bg-current data-[filled=false]:opacity-25"
            style={{ height: `${6 + bar * 3}px` }}
          />
        ))}
      </span>
      <span>{difficulty.name}</span>
    </span>
  );
}
