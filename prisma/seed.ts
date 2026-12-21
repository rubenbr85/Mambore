import "dotenv/config";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import { PrismaClient } from "../src/generated/prisma/client";
import { parseEmailList } from "../src/lib/auth/email";

// Seed de la lista blanca de editores a partir de SEED_EDITOR_EMAILS.
// Las dificultades NO se siembran aquí: las inserta la migración inicial.
// Cliente propio (no src/lib/prisma.ts, que es "server-only" y no carga fuera de Next).
neonConfig.webSocketConstructor = ws;
const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString: process.env.DIRECT_URL ?? process.env.DATABASE_URL }),
});

async function seedAllowedEditors(emails: string[]): Promise<void> {
  for (const email of emails) {
    await prisma.allowedEditor.upsert({ where: { email }, update: {}, create: { email } });
  }
}

async function main(): Promise<void> {
  const emails = parseEmailList(process.env.SEED_EDITOR_EMAILS);
  if (emails.length === 0) {
    console.warn("SEED_EDITOR_EMAILS está vacío: no se añade ningún editor.");
    return;
  }
  await seedAllowedEditors(emails);
  console.log(`Editores autorizados: ${emails.join(", ")}`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
