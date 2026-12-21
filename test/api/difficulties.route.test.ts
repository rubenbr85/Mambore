import { beforeEach, describe, expect, it, vi } from "vitest";

const listDifficulties = vi.fn();

vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("@/services/difficulty.service", () => ({ listDifficulties: () => listDifficulties() }));
vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const { GET } = await import("@/app/api/difficulties/route");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/difficulties", () => {
  it("whenGet_givenMasterData_then200WithList", async () => {
    // Given
    listDifficulties.mockResolvedValue([{ id: 1, code: "EASY", name: "Fácil" }]);
    // When
    const response = await GET();
    // Then
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual([{ id: 1, code: "EASY", name: "Fácil" }]);
  });

  it("whenGet_givenDatabaseError_then500", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    listDifficulties.mockRejectedValue(new Error("BD caída"));

    const response = await GET();

    expect(response.status).toBe(500);
  });
});
