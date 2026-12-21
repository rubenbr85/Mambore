import { Suspense } from "react";
import { signIn, signOut } from "@/auth";
import { getSession, isEditor } from "@/lib/auth/session";

export const metadata = { title: "Cuenta" };

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const PRIMARY =
  "h-14 w-full rounded-full bg-terracotta text-lg font-semibold text-on-terracotta active:scale-[0.98]";

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-10">
      <Suspense fallback={null}>
        <AccountContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function AccountContent({ searchParams }: LoginPageProps) {
  const session = await getSession();
  const email = session?.user?.email;
  if (email) {
    return <SignedIn email={email} editor={await isEditor()} />;
  }
  const { error } = await searchParams;
  return <SignInForm error={error} />;
}

function SignedIn({ email, editor }: { email: string; editor: boolean }) {
  return (
    <>
      <h1 className="font-display text-4xl font-bold tracking-tight">Tu cuenta</h1>
      <p className="text-lg">
        Has entrado como <strong className="font-semibold break-all">{email}</strong>.
        {editor ? " Puedes crear y editar recetas." : " Esta cuenta ya no tiene permiso para editar."}
      </p>
      <form
        action={async () => {
          "use server";
          await signOut({ redirectTo: "/" });
        }}
      >
        <button type="submit" className="h-14 w-full rounded-full bg-surface text-lg font-semibold">
          Salir
        </button>
      </form>
    </>
  );
}

function SignInForm({ error }: { error?: string }) {
  return (
    <>
      <h1 className="font-display text-4xl font-bold tracking-tight">Entrar</h1>
      <p className="text-lg text-muted">
        Para ver recetas no hace falta cuenta. Para crearlas y editarlas, entra con una cuenta de
        Google autorizada.
      </p>
      {error && (
        <p role="alert" className="rounded-2xl bg-clay/10 p-4 font-medium text-clay">
          {error === "AccessDenied"
            ? "Esta cuenta de Google no tiene permiso para editar recetas."
            : "No se ha podido iniciar sesión. Inténtalo de nuevo."}
        </p>
      )}
      <form
        action={async () => {
          "use server";
          await signIn("google", { redirectTo: "/" });
        }}
      >
        <button type="submit" className={PRIMARY}>
          Entrar con Google
        </button>
      </form>
    </>
  );
}
