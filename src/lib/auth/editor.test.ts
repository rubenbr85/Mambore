import { beforeEach, describe, expect, it, vi } from "vitest";

const findUnique = vi.fn();

vi.mock("@/lib/prisma", () => ({
  prisma: { allowedEditor: { findUnique: (...args: unknown[]) => findUnique(...args) } },
}));

const { canSignIn, isAllowedEditorEmail } = await import("@/lib/auth/editor");

function givenEditorInWhitelist(): void {
  findUnique.mockResolvedValue({ id: "editor-1" });
}

function givenEditorNotInWhitelist(): void {
  findUnique.mockResolvedValue(null);
}

function googleProfile(email: string | null, verified: boolean | null) {
  return { email, email_verified: verified };
}

beforeEach(() => {
  findUnique.mockReset();
});

describe("isAllowedEditorEmail", () => {
  it("whenCheck_givenEmailInWhitelist_thenTrue", async () => {
    // Given
    givenEditorInWhitelist();
    // When
    const result = await isAllowedEditorEmail("ana@x.com");
    // Then
    expect(result).toBe(true);
  });

  it("whenCheck_givenMixedCaseEmail_thenQueriesNormalizedEmail", async () => {
    givenEditorInWhitelist();

    await isAllowedEditorEmail("  Ana@X.com ");

    expect(findUnique).toHaveBeenCalledWith({
      where: { email: "ana@x.com" },
      select: { id: true },
    });
  });

  it("whenCheck_givenEmailNotInWhitelist_thenFalse", async () => {
    givenEditorNotInWhitelist();

    const result = await isAllowedEditorEmail("intruso@x.com");

    expect(result).toBe(false);
  });

  it("whenCheck_givenNullEmail_thenFalseWithoutQueryingDatabase", async () => {
    const result = await isAllowedEditorEmail(null);

    expect(result).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("whenCheck_givenBlankEmail_thenFalseWithoutQueryingDatabase", async () => {
    const result = await isAllowedEditorEmail("   ");

    expect(result).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("whenCheck_givenDatabaseError_thenPropagatesError", async () => {
    findUnique.mockRejectedValue(new Error("BD caída"));

    await expect(isAllowedEditorEmail("ana@x.com")).rejects.toThrow("BD caída");
  });
});

describe("canSignIn", () => {
  it("whenSignIn_givenVerifiedWhitelistedEmail_thenTrue", async () => {
    givenEditorInWhitelist();

    const result = await canSignIn(googleProfile("ana@x.com", true));

    expect(result).toBe(true);
  });

  it("whenSignIn_givenVerifiedEmailNotInWhitelist_thenFalse", async () => {
    givenEditorNotInWhitelist();

    const result = await canSignIn(googleProfile("intruso@x.com", true));

    expect(result).toBe(false);
  });

  it("whenSignIn_givenUnverifiedEmail_thenFalseWithoutQueryingDatabase", async () => {
    const result = await canSignIn(googleProfile("ana@x.com", false));

    expect(result).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("whenSignIn_givenMissingVerifiedFlag_thenFalse", async () => {
    const result = await canSignIn(googleProfile("ana@x.com", null));

    expect(result).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("whenSignIn_givenNoProfile_thenFalse", async () => {
    expect(await canSignIn(undefined)).toBe(false);
    expect(await canSignIn(null)).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });

  it("whenSignIn_givenVerifiedProfileWithoutEmail_thenFalse", async () => {
    const result = await canSignIn(googleProfile(null, true));

    expect(result).toBe(false);
    expect(findUnique).not.toHaveBeenCalled();
  });
});
