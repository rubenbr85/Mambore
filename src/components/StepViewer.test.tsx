// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { StepDto } from "@/types/recipe";
import { MockLink } from "../../test/dom";
import { ingredientRow } from "../../test/factories";

vi.mock("next/link", () => ({ default: MockLink }));

const { StepViewer } = await import("@/components/StepViewer");

function step(stepNumber: number, overrides: Partial<StepDto> = {}): StepDto {
  return {
    id: `s${stepNumber}`,
    stepNumber,
    description: `Descripción del paso ${stepNumber}`,
    jar: null,
    blade: null,
    speed: null,
    temperature: null,
    power: null,
    timeSeconds: null,
    ingredients: [],
    ...overrides,
  };
}

function renderViewer(steps: StepDto[]) {
  return render(<StepViewer recipeId="r1" title="Crema" steps={steps} />);
}

afterEach(() => {
  cleanup();
});

describe("StepViewer", () => {
  it("whenRender_givenSteps_thenShowsFirstStepAndProgress", () => {
    // Given / When
    renderViewer([step(1), step(2), step(3)]);
    // Then
    expect(screen.getByText("Descripción del paso 1")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
    expect(screen.getByText("1 de 3")).toBeTruthy();
  });

  it("whenNext_givenFirstStep_thenShowsSecond", async () => {
    renderViewer([step(1), step(2)]);

    await userEvent.click(screen.getByRole("button", { name: /Siguiente/ }));

    expect(screen.getByText("Descripción del paso 2")).toBeTruthy();
    expect(screen.getByText("2 de 2")).toBeTruthy();
  });

  it("whenPrevious_givenFirstStep_thenDisabled", () => {
    renderViewer([step(1), step(2)]);

    const previous = screen.getByRole("button", { name: /Anterior/ }) as HTMLButtonElement;

    expect(previous.disabled).toBe(true);
  });

  it("whenPrevious_givenSecondStep_thenBackToFirst", async () => {
    renderViewer([step(1), step(2)]);

    await userEvent.click(screen.getByRole("button", { name: /Siguiente/ }));
    await userEvent.click(screen.getByRole("button", { name: /Anterior/ }));

    expect(screen.getByText("Descripción del paso 1")).toBeTruthy();
  });

  it("whenLastStep_givenTerminar_thenShowsFinishedScreen", async () => {
    renderViewer([step(1)]);

    await userEvent.click(screen.getByRole("button", { name: /Terminar/ }));

    expect(screen.getByText("¡Listo! Crema")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Volver a la receta" }).getAttribute("href")).toBe("/recipes/r1");
  });

  it("whenRestart_givenFinished_thenBackToFirstStep", async () => {
    renderViewer([step(1)]);

    await userEvent.click(screen.getByRole("button", { name: /Terminar/ }));
    await userEvent.click(screen.getByRole("button", { name: "Empezar de nuevo" }));

    expect(screen.getByText("Descripción del paso 1")).toBeTruthy();
  });

  it("whenArrowKeys_givenSteps_thenNavigates", () => {
    renderViewer([step(1), step(2)]);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByText("Descripción del paso 2")).toBeTruthy();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByText("Descripción del paso 1")).toBeTruthy();
  });

  it("whenRender_givenMachineSettings_thenShowsOnlyPresentValues", () => {
    renderViewer([step(1, { speed: 5, temperature: 100, jar: "Principal", blade: "Picadora" })]);

    expect(screen.getByText("Velocidad")).toBeTruthy();
    expect(screen.getByText("Temperatura")).toBeTruthy();
    expect(screen.getByText("Principal")).toBeTruthy();
    expect(screen.getByText("Picadora")).toBeTruthy();
    expect(screen.queryByText("Potencia")).toBeNull();
  });

  it("whenRender_givenNoMachineSettingsNorTime_thenNoPanelNorTimer", () => {
    renderViewer([step(1)]);

    expect(screen.queryByLabelText("Configuración de la máquina")).toBeNull();
    expect(screen.queryByLabelText("Temporizador")).toBeNull();
  });

  it("whenRender_givenTime_thenShowsTimerWithDuration", () => {
    renderViewer([step(1, { timeSeconds: 90 })]);

    expect(screen.getByLabelText("Temporizador")).toBeTruthy();
    expect(screen.getByText("1:30")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Iniciar/ })).toBeTruthy();
  });

  it("whenRender_givenStepIngredients_thenListsThemInOrder", () => {
    renderViewer([step(1, { ingredients: [ingredientRow(1, "1 cebolla"), ingredientRow(2, "30 ml de aceite")] })]);

    expect(screen.getByRole("heading", { name: "Ingredientes de este paso" })).toBeTruthy();
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["1 cebolla", "30 ml de aceite"]);
  });

  it("whenNext_givenDifferentIngredients_thenShowsOnlyThoseOfCurrentStep", async () => {
    renderViewer([
      step(1, { ingredients: [ingredientRow(1, "1 cebolla")] }),
      step(2, { ingredients: [ingredientRow(2, "sal")] }),
    ]);

    await userEvent.click(screen.getByRole("button", { name: /Siguiente/ }));

    expect(screen.getByText("sal")).toBeTruthy();
    expect(screen.queryByText("1 cebolla")).toBeNull();
  });

  it("whenRender_givenNoStepIngredients_thenNoSection", () => {
    renderViewer([step(1)]);

    expect(screen.queryByText("Ingredientes de este paso")).toBeNull();
  });

  it("whenSwipeLeft_givenSteps_thenNext", () => {
    renderViewer([step(1), step(2)]);
    const main = screen.getByRole("main");

    fireEvent.pointerDown(main, { clientX: 300, clientY: 100 });
    fireEvent.pointerUp(main, { clientX: 150, clientY: 110 });

    expect(screen.getByText("Descripción del paso 2")).toBeTruthy();
  });
});
