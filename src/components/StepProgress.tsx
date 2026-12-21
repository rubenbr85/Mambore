/** Progreso de la receta: barra segmentada (un tramo por paso) y "Paso n de N". */
export function StepProgress({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex flex-1 items-center gap-3">
      <div
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        aria-label={`Paso ${current} de ${total}`}
        className="flex h-2 flex-1 gap-1"
      >
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={`h-full flex-1 rounded-full motion-safe:transition-colors ${
              index < current ? "bg-terracotta" : "bg-line"
            }`}
          />
        ))}
      </div>
      <span className="shrink-0 text-base font-medium text-muted tabular-nums">
        {current} de {total}
      </span>
    </div>
  );
}
