import { Suspense } from "react";
import { signIn } from "@/auth";

export const metadata = { title: "Entrar · Mambore" };

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 p-6">
      <h1 className="text-3xl font-semibold tracking-tight">Entrar</h1>
      <p className="text-neutral-600 dark:text-neutral-400">
        Ver recetas no requiere cuenta. Para crearlas o editarlas, entra con una cuenta de Google
        autorizada.
      </p>
      <Suspense fallback={null}>
        <LoginError searchParams={searchParams} />
      </Suspense>
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <button
          type="submit"
          className="h-14 w-full rounded-2xl bg-neutral-900 text-lg font-medium text-white active:scale-[0.98] dark:bg-white dark:text-neutral-900"
        >
          Entrar con Google
        </button>
      </form>
    </main>
  );
}

async function LoginError({ searchParams }: LoginPageProps) {
  const { error } = await searchParams;
  if (!error) {
    return null;
  }
  return (
    <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800 dark:bg-red-950 dark:text-red-200">
      {error === "AccessDenied"
        ? "Esta cuenta no está autorizada para editar recetas."
        : "No se ha podido iniciar sesión. Inténtalo de nuevo."}
    </p>
  );
}
