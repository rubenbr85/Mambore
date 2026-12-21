// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const alertTimerFinished = vi.fn();
vi.mock("@/lib/alert", () => ({ alertTimerFinished: () => alertTimerFinished() }));

const { StepTimer } = await import("@/components/StepTimer");

beforeEach(() => {
  vi.useFakeTimers();
  alertTimerFinished.mockReset();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("StepTimer", () => {
  it("whenStart_givenSeconds_thenCountsDown", () => {
    // Given
    render(<StepTimer seconds={5} />);
    // When
    fireEvent.click(screen.getByRole("button", { name: /Iniciar/ }));
    act(() => vi.advanceTimersByTime(2000));
    // Then
    expect(screen.getByText("0:03")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Pausar/ })).toBeTruthy();
  });

  it("whenPause_givenRunning_thenStopsCounting", () => {
    render(<StepTimer seconds={5} />);

    fireEvent.click(screen.getByRole("button", { name: /Iniciar/ }));
    act(() => vi.advanceTimersByTime(1000));
    fireEvent.click(screen.getByRole("button", { name: /Pausar/ }));
    act(() => vi.advanceTimersByTime(3000));

    expect(screen.getByText("0:04")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Seguir/ })).toBeTruthy();
  });

  it("whenFinish_givenRunningToZero_thenAlertsOnceAndShowsMessage", () => {
    render(<StepTimer seconds={2} />);

    fireEvent.click(screen.getByRole("button", { name: /Iniciar/ }));
    act(() => vi.advanceTimersByTime(5000));

    expect(screen.getByText("¡Tiempo!")).toBeTruthy();
    expect(alertTimerFinished).toHaveBeenCalledTimes(1);
  });

  it("whenReset_givenRunning_thenBackToFullTimeWithoutAlert", () => {
    render(<StepTimer seconds={5} />);

    fireEvent.click(screen.getByRole("button", { name: /Iniciar/ }));
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar temporizador" }));

    expect(screen.getByText("0:05")).toBeTruthy();
    expect(alertTimerFinished).not.toHaveBeenCalled();
  });

  it("whenRender_givenIdle_thenNoResetButton", () => {
    render(<StepTimer seconds={5} />);

    expect(screen.queryByRole("button", { name: "Reiniciar temporizador" })).toBeNull();
  });
});
