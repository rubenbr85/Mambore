import { describe, expect, it } from "vitest";
import { countdownProgress, countdownReducer, initialCountdown, type CountdownState } from "@/lib/countdown";

function running(remaining: number, total = 10): CountdownState {
  return { total, remaining, status: "running" };
}

describe("countdownReducer", () => {
  it("whenStart_givenIdle_thenRunningWithFullTime", () => {
    // Given
    const state = initialCountdown(10);
    // When
    const result = countdownReducer(state, { type: "start" });
    // Then
    expect(result).toEqual({ total: 10, remaining: 10, status: "running" });
  });

  it("whenStart_givenZeroTotal_thenStaysIdle", () => {
    const state = initialCountdown(0);
    expect(countdownReducer(state, { type: "start" })).toBe(state);
  });

  it("whenStart_givenFinished_thenRestartsFromTotal", () => {
    const finished: CountdownState = { total: 10, remaining: 0, status: "finished" };
    expect(countdownReducer(finished, { type: "start" })).toEqual(running(10));
  });

  it("whenTick_givenRunning_thenDecrementsOneSecond", () => {
    expect(countdownReducer(running(5), { type: "tick" })).toEqual(running(4));
  });

  it("whenTick_givenLastSecond_thenFinished", () => {
    expect(countdownReducer(running(1), { type: "tick" })).toEqual({ total: 10, remaining: 0, status: "finished" });
  });

  it("whenTick_givenPaused_thenUnchanged", () => {
    const paused: CountdownState = { total: 10, remaining: 4, status: "paused" };
    expect(countdownReducer(paused, { type: "tick" })).toBe(paused);
  });

  it("whenTick_givenFinished_thenNeverBelowZero", () => {
    const finished: CountdownState = { total: 10, remaining: 0, status: "finished" };
    expect(countdownReducer(finished, { type: "tick" }).remaining).toBe(0);
  });

  it("whenPause_givenRunning_thenPausedKeepingRemaining", () => {
    expect(countdownReducer(running(7), { type: "pause" })).toEqual({ total: 10, remaining: 7, status: "paused" });
  });

  it("whenPause_givenIdle_thenUnchanged", () => {
    const idle = initialCountdown(10);
    expect(countdownReducer(idle, { type: "pause" })).toBe(idle);
  });

  it("whenStart_givenPaused_thenResumesFromRemaining", () => {
    const paused: CountdownState = { total: 10, remaining: 4, status: "paused" };
    expect(countdownReducer(paused, { type: "start" })).toEqual(running(4));
  });

  it("whenReset_givenNewTotal_thenIdleWithNewTotal", () => {
    expect(countdownReducer(running(3), { type: "reset", total: 30 })).toEqual(initialCountdown(30));
  });

  it("whenReset_givenNoTotal_thenIdleWithSameTotal", () => {
    expect(countdownReducer(running(3), { type: "reset" })).toEqual(initialCountdown(10));
  });
});

describe("countdownProgress", () => {
  it("whenProgress_givenHalfway_thenHalf", () => {
    expect(countdownProgress(running(5))).toBe(0.5);
  });

  it("whenProgress_givenNotStarted_thenZero", () => {
    expect(countdownProgress(initialCountdown(10))).toBe(0);
  });

  it("whenProgress_givenZeroTotal_thenZero", () => {
    expect(countdownProgress(initialCountdown(0))).toBe(0);
  });
});
