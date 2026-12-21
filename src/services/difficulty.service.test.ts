import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock } from "../../test/prisma-mock";

const prisma = createPrismaMock();
vi.mock("@/lib/prisma", () => ({ prisma }));

const { listDifficulties } = await import("@/services/difficulty.service");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("listDifficulties", () => {
  it("whenList_givenMasterRows_thenOrderedBySortOrderAsDtos", async () => {
    // Given
    prisma.difficulty.findMany.mockResolvedValue([
      { id: 1, code: "EASY", name: "Fácil" },
      { id: 2, code: "MEDIUM", name: "Media" },
    ]);
    // When
    const result = await listDifficulties();
    // Then
    expect(result).toEqual([
      { id: 1, code: "EASY", name: "Fácil" },
      { id: 2, code: "MEDIUM", name: "Media" },
    ]);
    expect(prisma.difficulty.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: { sortOrder: "asc" } }),
    );
  });

  it("whenList_givenEmptyTable_thenEmptyList", async () => {
    prisma.difficulty.findMany.mockResolvedValue([]);
    expect(await listDifficulties()).toEqual([]);
  });
});
