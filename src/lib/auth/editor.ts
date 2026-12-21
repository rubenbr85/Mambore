import "server-only";
import { prisma } from "@/lib/prisma";
import { normalizeEmail } from "@/lib/auth/email";

/** Perfil de Google tal y como llega al callback signIn de Auth.js. */
export type GoogleSignInProfile = {
  email?: string | null;
  email_verified?: boolean | null;
};

/** true si el email está en la lista blanca de editores (tabla allowed_editors). */
export async function isAllowedEditorEmail(email: string | null | undefined): Promise<boolean> {
  const normalized = normalizeEmail(email);
  if (!normalized) {
    return false;
  }
  const editor = await prisma.allowedEditor.findUnique({
    where: { email: normalized },
    select: { id: true },
  });
  return editor !== null;
}

/**
 * Decide si una cuenta de Google puede iniciar sesión: email verificado por
 * Google y presente en la lista blanca. Solo los editores necesitan sesión;
 * la lectura de recetas es pública.
 */
export async function canSignIn(profile: GoogleSignInProfile | null | undefined): Promise<boolean> {
  if (!profile || profile.email_verified !== true) {
    return false;
  }
  return isAllowedEditorEmail(profile.email);
}
