"use client";

import { IconPause, IconPlay, IconReset, IconTimer } from "@/components/icons";
import { useCountdown } from "@/hooks/useCountdown";
import { alertTimerFinished } from "@/lib/alert";
import { countdownProgress } from "@/lib/countdown";
import { formatDuration } from "@/lib/format";

const BUTTON = "flex h-16 items-center justify-center gap-2 rounded-full px-6 text-lg font-semibold active:scale-[0.97]";

/** Temporizador del paso. Se monta con key = id del paso, así se reinicia al cambiar de paso. */
export function StepTimer({ seconds }: { seconds: number }) {
  const { state, start, pause, reset } = useCountdown(seconds, alertTimerFinished);
  const finished = state.status === "finished";
  const running = state.status === "running";

  return (
    <section
      aria-label="Temporizador"
      className={`relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[28px] p-5 md:p-6 ${
        finished ? "bg-terracotta text-on-terracotta" : "bg-surface"
      }`}
    >
      {!finished && (
        <span
          className="absolute inset-y-0 left-0 bg-terracotta/12 motion-safe:transition-[width] motion-safe:duration-1000 motion-safe:ease-linear"
          style={{ width: `${countdownProgress(state) * 100}%` }}
          aria-hidden="true"
        />
      )}
      <div className="relative flex items-center gap-3">
        <IconTimer size={28} className={finished ? "" : "text-terracotta"} />
        <span className="font-display text-5xl font-bold tabular-nums" aria-live={finished ? "assertive" : "off"}>
          {finished ? "¡Tiempo!" : formatDuration(state.remaining)}
        </span>
      </div>
      <div className="relative flex gap-2">
        {state.status !== "idle" && (
          <button type="button" onClick={reset} aria-label="Reiniciar temporizador" className={`${BUTTON} w-16 px-0 ${finished ? "bg-on-terracotta/15" : "bg-surface-sunk"}`}>
            <IconReset />
          </button>
        )}
        {!finished && (
          <button type="button" onClick={running ? pause : start} className={`${BUTTON} bg-terracotta text-on-terracotta`}>
            {running ? <IconPause size={22} /> : <IconPlay size={22} />}
            {running ? "Pausar" : state.status === "paused" ? "Seguir" : "Iniciar"}
          </button>
        )}
      </div>
    </section>
  );
}
