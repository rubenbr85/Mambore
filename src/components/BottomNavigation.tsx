import { getSession, isEditor } from "@/lib/auth/session";
import { BottomNavigationLinks } from "@/components/BottomNavigationLinks";

/** Barra inferior en móvil. Lee la sesión: va dentro de <Suspense>. */
export async function BottomNavigation() {
  const [session, editor] = await Promise.all([getSession(), isEditor()]);
  return <BottomNavigationLinks signedIn={Boolean(session?.user)} editor={editor} />;
}
