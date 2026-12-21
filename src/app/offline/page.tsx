import Link from "next/link";

export const metadata = { title: "Sin conexión" };

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-4 px-6 py-12">
      <h1 className="font-display text-3xl font-bold">Sin conexión</h1>
      <p className="text-lg text-muted">
        Esta página no está guardada en el dispositivo. Las recetas que ya hayas abierto siguen
        disponibles; el resto se cargará cuando vuelvas a tener conexión.
      </p>
      <Link
        href="/"
        className="flex h-14 items-center self-start rounded-full bg-terracotta px-8 text-lg font-semibold text-on-terracotta"
      >
        Ir a las recetas
      </Link>
    </main>
  );
}
