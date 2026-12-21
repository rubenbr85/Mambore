import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-6 py-12">
      <h1 className="font-display text-3xl font-bold">Esta receta no existe</h1>
      <p className="text-muted">Puede que se haya borrado o que el enlace esté incompleto.</p>
      <Link
        href="/"
        className="flex h-14 items-center self-start rounded-full bg-terracotta px-8 text-lg font-semibold text-on-terracotta"
      >
        Ver todas las recetas
      </Link>
    </main>
  );
}
