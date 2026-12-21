import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { canSignIn } from "@/lib/auth/editor";

// Auth.js v5. Lee AUTH_SECRET, AUTH_GOOGLE_ID y AUTH_GOOGLE_SECRET del entorno.
// Sesión JWT en cookie: no hacen falta tablas de usuarios/sesiones.
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  callbacks: {
    signIn: ({ profile }) => canSignIn(profile),
  },
});
