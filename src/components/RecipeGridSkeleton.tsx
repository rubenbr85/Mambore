/** Esqueleto de carga de la home (mismas proporciones que el contenido real). */
export function RecipeGridSkeleton({ withControls = false }: { withControls?: boolean }) {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Cargando recetas">
      {withControls && (
        <div className="flex flex-col gap-3">
          <div className="h-14 rounded-full bg-surface-sunk" />
          <div className="flex gap-2">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-11 w-24 rounded-full bg-surface-sunk" />
            ))}
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="flex flex-col gap-3 motion-safe:animate-pulse">
            <div className="aspect-[4/3] rounded-[28px] bg-surface-sunk" />
            <div className="h-6 w-3/4 rounded-full bg-surface-sunk" />
            <div className="h-5 w-1/2 rounded-full bg-surface-sunk" />
          </div>
        ))}
      </div>
    </div>
  );
}
