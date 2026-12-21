import "server-only";
import { auth } from "@/auth";
import { isAllowedEditorEmail } from "@/lib/auth/editor";

export class UnauthorizedError extends Error {
  constructor() {
    super("Necesitas iniciar sesión con una cuenta autorizada");
    this.name = "UnauthorizedError";
  }
}

/**
 * Para route handlers de escritura (Paso 2). Comprueba la sesión y vuelve a
 * consultar la lista blanca, para que retirar un email de la BD surta efecto
 * aunque su JWT siga vigente. Devuelve el email del editor.
 */
export async function requireEditor(): Promise<string> {
  const session = await auth();
  const email = session?.user?.email ?? null;
  const allowed = await isAllowedEditorEmail(email);
  if (!allowed || !email) {
    throw new UnauthorizedError();
  }
  return email;
}
