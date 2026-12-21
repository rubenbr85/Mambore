import "server-only";
import { connection } from "next/server";
import type { Session } from "next-auth";
import { auth } from "@/auth";
import { isAllowedEditorEmail } from "@/lib/auth/editor";

/**
 * Sesión actual para Server Components. connection() marca la lectura como
 * de tiempo de petición: Auth.js usa valores aleatorios (crypto) antes de leer
 * la cookie y, sin esto, Next lo detecta durante el prerender.
 */
export async function getSession(): Promise<Session | null> {
  await connection();
  return auth();
}

/** true si hay sesión y su email sigue en la lista blanca. Para mostrar/ocultar UI de edición. */
export async function isEditor(): Promise<boolean> {
  const session = await getSession();
  return isAllowedEditorEmail(session?.user?.email ?? null);
}
