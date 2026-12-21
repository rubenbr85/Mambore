"use client";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-6 py-12">
      <h1 className="font-display text-3xl font-bold">No se han podido cargar las recetas</h1>
      <p className="text-muted">
        El servidor no ha respondido. Comprueba tu conexión y vuelve a intentarlo.
      </p>
      <button
        type="button"
        onClick={reset}
        className="h-14 self-start rounded-full bg-terracotta px-8 text-lg font-semibold text-on-terracotta active:scale-[0.98]"
      >
        Reintentar
      </button>
    </main>
  );
}
