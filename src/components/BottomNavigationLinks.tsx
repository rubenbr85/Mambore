"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { IconHome, IconPlus, IconUser } from "@/components/icons";

type Props = { signedIn: boolean; editor: boolean };

function NavItem({ href, label, active, children }: { href: string; label: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-2xl text-sm font-medium ${
        active ? "text-terracotta" : "text-muted"
      }`}
    >
      {children}
      <span>{label}</span>
    </Link>
  );
}

/** Rutas con barra inferior; el resto tiene su propia barra de acción (Empezar, Guardar, Siguiente). */
export function showsBottomNavigation(pathname: string): boolean {
  return pathname === "/" || pathname === "/login";
}

/** Solo en móvil y en las pantallas de primer nivel. */
export function BottomNavigationLinks({ signedIn, editor }: Props) {
  const pathname = usePathname();
  if (!showsBottomNavigation(pathname)) {
    return null;
  }
  return (
    <nav
      aria-label="Navegación principal"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface/95 px-4 pt-2 backdrop-blur md:hidden"
    >
      <NavItem href="/" label="Recetas" active={pathname === "/"}>
        <IconHome />
      </NavItem>
      {editor && (
        <NavItem href="/recipes/new" label="Nueva" active={pathname === "/recipes/new"}>
          <IconPlus />
        </NavItem>
      )}
      <NavItem href="/login" label={signedIn ? "Cuenta" : "Entrar"} active={pathname === "/login"}>
        <IconUser />
      </NavItem>
    </nav>
  );
}
