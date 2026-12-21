import Link from "next/link";
import { getSession } from "@/lib/auth/session";

/** Acceso a la cuenta en la cabecera (escritorio/iPad). Va dentro de <Suspense>. */
export async function AuthStatus() {
  const session = await getSession();
  const email = session?.user?.email;
  return (
    <Link href="/login" className="flex h-11 items-center rounded-full px-4 font-medium text-muted hover:text-ink">
      {email ? <span className="max-w-56 truncate">{email}</span> : "Entrar"}
    </Link>
  );
}
