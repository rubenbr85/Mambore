import { beforeEach, describe, expect, it, vi } from "vitest";

const auth = vi.fn();
const isAllowedEditorEmail = vi.fn();
const connection = vi.fn();

vi.mock("next/server", () => ({ connection: () => connection() }));

vi.mock("@/auth", () => ({ auth: () => auth() }));
vi.mock("@/lib/auth/editor", () => ({
  isAllowedEditorEmail: (email: string | null) => isAllowedEditorEmail(email),
}));

const { getSession, isEditor } = await import("@/lib/auth/session");

beforeEach(() => {
  auth.mockReset();
  isAllowedEditorEmail.mockReset();
  connection.mockReset();
  connection.mockResolvedValue(undefined);
});

describe("getSession", () => {
  it("whenGet_givenSession_thenWaitsForRequestThenReturnsSession", async () => {
    // Given
    auth.mockResolvedValue({ user: { email: "ana@x.com" } });
    // When
    const session = await getSession();
    // Then
    expect(session).toEqual({ user: { email: "ana@x.com" } });
    expect(connection.mock.invocationCallOrder[0]).toBeLessThan(auth.mock.invocationCallOrder[0]);
  });

  it("whenGet_givenNoSession_thenNull", async () => {
    auth.mockResolvedValue(null);

    expect(await getSession()).toBeNull();
  });
});

describe("isEditor", () => {
  it("whenCheck_givenSessionInWhitelist_thenTrue", async () => {
    // Given
    auth.mockResolvedValue({ user: { email: "ana@x.com" } });
    isAllowedEditorEmail.mockResolvedValue(true);
    // When
    const result = await isEditor();
    // Then
    expect(result).toBe(true);
    expect(isAllowedEditorEmail).toHaveBeenCalledWith("ana@x.com");
  });

  it("whenCheck_givenSessionRemovedFromWhitelist_thenFalse", async () => {
    auth.mockResolvedValue({ user: { email: "ana@x.com" } });
    isAllowedEditorEmail.mockResolvedValue(false);

    expect(await isEditor()).toBe(false);
  });

  it("whenCheck_givenNoSession_thenFalseCheckingNullEmail", async () => {
    auth.mockResolvedValue(null);
    isAllowedEditorEmail.mockResolvedValue(false);

    expect(await isEditor()).toBe(false);
    expect(isAllowedEditorEmail).toHaveBeenCalledWith(null);
  });
});
