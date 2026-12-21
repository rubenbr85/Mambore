import { useEffect, useReducer } from "react";
import { countdownReducer, initialCountdown, type CountdownState } from "@/lib/countdown";

export type CountdownControls = {
  state: CountdownState;
  start: () => void;
  pause: () => void;
  reset: () => void;
};

/** Cuenta atrás de `seconds` segundos. Llama a onFinish una vez al llegar a 0. */
export function useCountdown(seconds: number, onFinish: () => void): CountdownControls {
  const [state, dispatch] = useReducer(countdownReducer, seconds, initialCountdown);

  useEffect(() => {
    dispatch({ type: "reset", total: seconds });
  }, [seconds]);

  useEffect(() => {
    if (state.status !== "running") {
      return;
    }
    const timer = setInterval(() => dispatch({ type: "tick" }), 1000);
    return () => clearInterval(timer);
  }, [state.status]);

  useEffect(() => {
    if (state.status === "finished") {
      onFinish();
    }
    // onFinish puede cambiar de identidad en cada render: solo interesa el cambio de estado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status]);

  return {
    state,
    start: () => dispatch({ type: "start" }),
    pause: () => dispatch({ type: "pause" }),
    reset: () => dispatch({ type: "reset" }),
  };
}
