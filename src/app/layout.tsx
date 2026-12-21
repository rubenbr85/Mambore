import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { AuthStatus } from "@/components/AuthStatus";
import { BottomNavigation } from "@/components/BottomNavigation";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { IconPot } from "@/components/icons";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Display: números de paso y títulos. Grotesca con carácter, cálida y legible a distancia.
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Mambore", template: "%s · Mambore" },
  description: "Recetas guiadas paso a paso para tu robot de cocina",
  applicationName: "Mambore",
  appleWebApp: { capable: true, title: "Mambore", statusBarStyle: "default" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f1e8" },
    { media: "(prefers-color-scheme: dark)", color: "#1a1411" },
  ],
  viewportFit: "cover",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-cream text-ink">
        <header className="pt-safe mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pb-2 md:px-8">
          <Link href="/" className="flex items-center gap-2 text-terracotta" aria-label="Mambore, inicio">
            <IconPot size={28} />
            <span className="font-display text-2xl font-bold tracking-tight text-ink">Mambore</span>
          </Link>
          <div className="hidden md:block">
            <Suspense fallback={null}>
              <AuthStatus />
            </Suspense>
          </div>
        </header>
        <div className="flex flex-1 flex-col pb-24 md:pb-8">{children}</div>
        <Suspense fallback={null}>
          <BottomNavigation />
        </Suspense>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
