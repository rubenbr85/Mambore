// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MockImage, MockLink } from "../../test/dom";

vi.mock("next/link", () => ({ default: MockLink }));
vi.mock("next/image", () => ({ default: MockImage }));

const { RecipeCard } = await import("@/components/RecipeCard");
const { DifficultyBadge, difficultyLevel } = await import("@/components/DifficultyBadge");

const RECIPE = {
  id: "r1",
  title: "Crema de calabaza",
  imageUrl: "https://img.example.com/crema.jpg",
  difficulty: { id: 2, code: "MEDIUM", name: "Media" },
  totalTimeMinutes: 75,
};

afterEach(() => {
  cleanup();
});

describe("RecipeCard", () => {
  it("whenRender_givenRecipe_thenLinksToDetailWithTitleDifficultyAndTime", () => {
    const { container } = render(<RecipeCard recipe={RECIPE} />);

    expect(screen.getByRole("link").getAttribute("href")).toBe("/recipes/r1");
    expect(screen.getByRole("heading", { name: "Crema de calabaza" })).toBeTruthy();
    expect(screen.getByText("Media")).toBeTruthy();
    expect(screen.getByText("1 h 15 min")).toBeTruthy();
    expect(container.querySelector("img")?.getAttribute("src")).toBe(RECIPE.imageUrl);
  });

  it("whenRender_givenNoImage_thenPlaceholderInsteadOfImg", () => {
    const { container } = render(<RecipeCard recipe={{ ...RECIPE, imageUrl: null }} />);

    expect(container.querySelector("img")).toBeNull();
  });
});

describe("DifficultyBadge", () => {
  it("whenRender_givenHard_thenNameAndThreeFilledBars", () => {
    const { container } = render(<DifficultyBadge difficulty={{ id: 3, code: "HARD", name: "Difícil" }} />);

    expect(screen.getByText("Difícil")).toBeTruthy();
    expect(container.querySelectorAll('[data-filled="true"]')).toHaveLength(3);
  });
});

describe("difficultyLevel", () => {
  it.each([
    ["EASY", 1, "text-sage"],
    ["MEDIUM", 2, "text-amber"],
    ["HARD", 3, "text-clay"],
    ["OTRA", 1, "text-muted"],
  ])("whenLevel_given%s_then%sBars", (code, bars, color) => {
    expect(difficultyLevel(code)).toEqual({ bars, color });
  });
});
