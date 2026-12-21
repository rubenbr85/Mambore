import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
const isAllowedEditorEmail = vi.fn();

vi.mock("@/auth", () => ({ auth: () => auth() }));
vi.mock("@/lib/auth/editor", () => ({
  isAllowedEditorEmail: (email: string | null) => isAllowedEditorEmail(email),
}));

const { requireEditor, UnauthorizedError } = await import("@/lib/auth/require-editor");

function givenSession(email: string | null) {
  auth.mockResolvedValue(email === null ? { user: {} } : { user: { email } });
}

beforeEach(() => {
  auth.mockReset();
  isAllowedEditorEmail.mockReset();
});

describe("requireEditor", () => {
  it("whenRequire_givenSessionOfWhitelistedEditor_thenReturnsEmail", async () => {
    // Given
    givenSession("ana@x.com");
    isAllowedEditorEmail.mockResolvedValue(true);
    // When
    const email = await requireEditor();
    // Then
    expect(email).toBe("ana@x.com");
    expect(isAllowedEditorEmail).toHaveBeenCalledWith("ana@x.com");
  });

  it("whenRequire_givenEditorRemovedFromWhitelist_thenThrowsUnauthorized", async () => {
    givenSession("ana@x.com");
    isAllowedEditorEmail.mockResolvedValue(false);

    await expect(requireEditor()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("whenRequire_givenNoSession_thenThrowsUnauthorized", async () => {
    auth.mockResolvedValue(null);
    isAllowedEditorEmail.mockResolvedValue(false);

    await expect(requireEditor()).rejects.toBeInstanceOf(UnauthorizedError);
    expect(isAllowedEditorEmail).toHaveBeenCalledWith(null);
  });

  it("whenRequire_givenSessionWithoutEmail_thenThrowsUnauthorized", async () => {
    givenSession(null);
    isAllowedEditorEmail.mockResolvedValue(false);

    await expect(requireEditor()).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it("whenRequire_givenUnauthorized_thenErrorHasSpanishMessage", async () => {
    auth.mockResolvedValue(null);
    isAllowedEditorEmail.mockResolvedValue(false);

    await expect(requireEditor()).rejects.toThrow("Necesitas iniciar sesión con una cuenta autorizada");
  });
});
