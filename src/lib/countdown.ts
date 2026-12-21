// Estado puro del temporizador de un paso. El hook useCountdown lo conecta a setInterval.

export type CountdownStatus = "idle" | "running" | "paused" | "finished";

export type CountdownState = {
  total: number;
  remaining: number;
  status: CountdownStatus;
};

export type CountdownAction =
  | { type: "start" }
  | { type: "pause" }
  | { type: "reset"; total?: number }
  | { type: "tick" };

export function initialCountdown(total: number): CountdownState {
  return { total, remaining: total, status: "idle" };
}

function tick(state: CountdownState): CountdownState {
  if (state.status !== "running") {
    return state;
  }
  const remaining = Math.max(0, state.remaining - 1);
  return { ...state, remaining, status: remaining === 0 ? "finished" : "running" };
}

function start(state: CountdownState): CountdownState {
  if (state.total <= 0) {
    return state;
  }
  if (state.status === "finished") {
    return { ...state, remaining: state.total, status: "running" };
  }
  return { ...state, status: "running" };
}

export function countdownReducer(state: CountdownState, action: CountdownAction): CountdownState {
  switch (action.type) {
    case "start":
      return start(state);
    case "pause":
      return state.status === "running" ? { ...state, status: "paused" } : state;
    case "reset":
      return initialCountdown(action.total ?? state.total);
    case "tick":
      return tick(state);
  }
}

/** Fracción consumida (0..1), para la barra/anillo del temporizador. */
export function countdownProgress(state: CountdownState): number {
  if (state.total <= 0) {
    return 0;
  }
  return (state.total - state.remaining) / state.total;
}
