// Doble de Prisma para tests de servicios. $transaction ejecuta el callback
// con este mismo objeto como cliente de transacción.
import { vi } from "vitest";

export function createPrismaMock() {
  const mock = {
    recipe: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findUniqueOrThrow: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      deleteMany: vi.fn(),
    },
    ingredient: { deleteMany: vi.fn() },
    stepIngredient: { createMany: vi.fn() },
    step: {
      count: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      deleteMany: vi.fn(),
      findFirst: vi.fn(),
    },
    difficulty: { findMany: vi.fn() },
    $queryRaw: vi.fn(),
    $executeRaw: vi.fn(),
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation((callback: (tx: typeof mock) => unknown) => callback(mock));
  return mock;
}

/** Texto SQL de una llamada a $executeRaw/$queryRaw con tagged template. */
export function sqlOf(call: unknown[]): string {
  const strings = call[0] as TemplateStringsArray;
  return strings.join("?").replace(/\s+/g, " ").trim();
}
