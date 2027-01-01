// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { ShareRecipeButton } = await import("@/components/ShareRecipeButton");

const originalShareDescriptor = Object.getOwnPropertyDescriptor(navigator, "share");
const originalClipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, "clipboard");

function setNavigatorProperty(property: "share" | "clipboard", value: unknown) {
  Object.defineProperty(navigator, property, { configurable: true, value });
}

function restoreNavigatorProperty(property: "share" | "clipboard", descriptor: PropertyDescriptor | undefined) {
  if (descriptor) {
    Object.defineProperty(navigator, property, descriptor);
  } else {
    Reflect.deleteProperty(navigator, property);
  }
}

afterEach(() => {
  cleanup();
  restoreNavigatorProperty("share", originalShareDescriptor);
  restoreNavigatorProperty("clipboard", originalClipboardDescriptor);
  window.history.replaceState(null, "", "/");
  vi.restoreAllMocks();
});

describe("ShareRecipeButton", () => {
  it("whenShare_givenNativeShareAvailable_thenSharesRecipeTitleAndCanonicalUrl", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    setNavigatorProperty("share", share);
    window.history.replaceState(null, "", "/recipes/r1?source=home#details");
    render(<ShareRecipeButton title="Crema de verduras" />);

    fireEvent.click(screen.getByRole("button", { name: "Compartir receta" }));

    expect(share).toHaveBeenCalledWith({
      title: "Crema de verduras",
      text: "Crema de verduras",
      url: "http://localhost:3000/recipes/r1",
    });
    expect(screen.getByRole("status").textContent).toBe("");
  });

  it("whenNativeShareUnavailable_thenCopiesRecipeUrlToClipboard", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setNavigatorProperty("share", undefined);
    setNavigatorProperty("clipboard", { writeText });
    window.history.replaceState(null, "", "/recipes/r2?source=home");
    render(<ShareRecipeButton title="Sopa" />);

    fireEvent.click(screen.getByRole("button", { name: "Compartir receta" }));

    expect(writeText).toHaveBeenCalledWith("http://localhost:3000/recipes/r2");
    expect(await screen.findByText("Enlace copiado")).toBeTruthy();
  });

  it("whenNativeShareIsCancelled_thenDoesNotCopyOrShowAnError", async () => {
    const share = vi.fn().mockRejectedValue(new DOMException("Cancelled", "AbortError"));
    const writeText = vi.fn();
    setNavigatorProperty("share", share);
    setNavigatorProperty("clipboard", { writeText });
    render(<ShareRecipeButton title="Sopa" />);

    fireEvent.click(screen.getByRole("button", { name: "Compartir receta" }));

    await vi.waitFor(() => expect(share).toHaveBeenCalledOnce());
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByRole("status").textContent).toBe("");
  });
});
