import "dotenv/config";
import { defineConfig } from "prisma/config";

// La CLI (migraciones, Studio) usa la conexión DIRECTA de Neon (sin pooler).
// La app en runtime usa DATABASE_URL (pooled) vía driver adapter: ver src/lib/prisma.ts.
// Se usa process.env con fallback para que `prisma generate` funcione sin .env (CI/Vercel build).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
