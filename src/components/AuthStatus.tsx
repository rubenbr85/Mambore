import Link from "next/link";
import { auth, signOut } from "@/auth";

/** Muestra "Entrar" o el email del editor con "Salir". Va dentro de <Suspense>. */
export async function AuthStatus() {
  const session = await auth();
  const email = session?.user?.email;

  if (!email) {
    return (
      <Link href="/login" className="text-sm font-medium underline-offset-4 hover:underline">
        Entrar
      </Link>
    );
  }

  return (
    <form
      className="flex items-center gap-3 text-sm"
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}
    >
      <span className="truncate text-neutral-600 dark:text-neutral-400">{email}</span>
      <button type="submit" className="font-medium underline-offset-4 hover:underline">
        Salir
      </button>
    </form>
  );
}
