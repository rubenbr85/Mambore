import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPrismaMock, sqlOf } from "../../test/prisma-mock";

const prisma = createPrismaMock();
vi.mock("@/lib/prisma", () => ({ prisma }));

const { buildContainsPattern, escapeLikePattern, findRecipeIdsMatching } = await import(
  "@/services/recipe-search"
);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("escapeLikePattern", () => {
  it("whenEscape_givenPlainText_thenUnchanged", () => {
    expect(escapeLikePattern("pollo asado")).toBe("pollo asado");
  });

  it("whenEscape_givenLikeWildcards_thenEscaped", () => {
    expect(escapeLikePattern("50%_off")).toBe("50\\%\\_off");
  });

  it("whenEscape_givenBackslash_thenEscaped", () => {
    expect(escapeLikePattern("a\\b")).toBe("a\\\\b");
  });

  it("whenEscape_givenEmptyText_thenEmpty", () => {
    expect(escapeLikePattern("")).toBe("");
  });
});

describe("buildContainsPattern", () => {
  it("whenBuild_givenTerm_thenWrappedWithPercent", () => {
    expect(buildContainsPattern("limón")).toBe("%limón%");
  });
});

describe("findRecipeIdsMatching", () => {
  it("whenSearch_givenMatches_thenReturnsIds", async () => {
    // Given
    prisma.$queryRaw.mockResolvedValue([{ id: "a" }, { id: "b" }]);
    // When
    const ids = await findRecipeIdsMatching("limon");
    // Then
    expect(ids).toEqual(["a", "b"]);
  });

  it("whenSearch_givenTerm_thenUsesUnaccentOnAllFieldsWithParameterizedPattern", async () => {
    prisma.$queryRaw.mockResolvedValue([]);

    await findRecipeIdsMatching("50%");

    const call = prisma.$queryRaw.mock.calls[0];
    const sql = sqlOf(call);
    expect(sql).toContain("unaccent(lower(r.title))");
    expect(sql).toContain("unaccent(lower(r.description))");
    expect(sql).toContain("unaccent(lower(i.raw_text))");
    expect(sql).toContain("unaccent(lower(coalesce(i.normalized, '')))");
    expect(call.slice(1)).toEqual(["%50\\%%", "%50\\%%", "%50\\%%", "%50\\%%"]);
  });

  it("whenSearch_givenNoMatches_thenEmptyList", async () => {
    prisma.$queryRaw.mockResolvedValue([]);
    expect(await findRecipeIdsMatching("nada")).toEqual([]);
  });
});
