"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { IconCheck, IconChevronLeft, IconChevronRight, IconClose } from "@/components/icons";
import { MachineSettings } from "@/components/MachineSettings";
import { StepIngredients } from "@/components/StepIngredients";
import { StepProgress } from "@/components/StepProgress";
import { StepTimer } from "@/components/StepTimer";
import { useSwipe } from "@/hooks/useSwipe";
import { useWakeLock } from "@/hooks/useWakeLock";
import type { StepDto } from "@/types/recipe";

type Props = { recipeId: string; title: string; steps: StepDto[] };

const NAV_BUTTON =
  "flex h-16 flex-1 items-center justify-center gap-2 rounded-full text-xl font-semibold active:scale-[0.98] disabled:opacity-35 disabled:active:scale-100";

/** Índice y estado "terminado" del recorrido por los pasos. */
function useStepNavigation(total: number) {
  const [index, setIndex] = useState(0);
  const [done, setDone] = useState(false);
  const next = useCallback(() => {
    if (index >= total - 1) {
      setDone(true);
      return;
    }
    setIndex(index + 1);
  }, [index, total]);
  const previous = useCallback(() => setIndex((current) => Math.max(0, current - 1)), []);
  const restart = useCallback(() => {
    setIndex(0);
    setDone(false);
  }, []);
  return { index, done, next, previous, restart };
}

/** Flechas del teclado (iPad con teclado, escritorio). */
function useArrowKeys(onNext: () => void, onPrevious: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") onNext();
      if (event.key === "ArrowLeft") onPrevious();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext, onPrevious]);
}

/** Modo guiado a pantalla completa: un paso cada vez, grande y legible a distancia. */
export function StepViewer({ recipeId, title, steps }: Props) {
  const { index, done, next, previous, restart } = useStepNavigation(steps.length);
  const swipe = useSwipe(next, previous);
  useArrowKeys(next, previous);
  useWakeLock(true);

  if (done) {
    return <FinishedScreen recipeId={recipeId} title={title} onRestart={restart} />;
  }
  const step = steps[index];
  const isLast = index === steps.length - 1;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-cream">
      <header className="pt-safe flex items-center gap-4 px-5 pb-3 md:px-10">
        <Link
          href={`/recipes/${recipeId}`}
          aria-label="Salir del modo guiado"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-ink"
        >
          <IconClose />
        </Link>
        <StepProgress current={index + 1} total={steps.length} />
      </header>

      <main {...swipe} className="flex-1 touch-pan-y overflow-y-auto px-5 pt-2 pb-6 select-none md:px-10">
        <div key={step.id} className="animate-step-in mx-auto grid max-w-5xl gap-6 lg:grid-cols-[1fr_1fr] lg:gap-10">
          <div className="flex flex-col gap-3" aria-live="polite">
            <span className="font-display text-[5rem] leading-[0.85] font-extrabold text-terracotta tabular-nums md:text-[9rem]">
              {step.stepNumber}
            </span>
            <p className="max-w-[28ch] text-[1.6rem] leading-snug font-medium text-pretty md:text-[2.1rem]">
              {step.description}
            </p>
            <StepIngredients ingredients={step.ingredients} />
          </div>
          <div className="flex flex-col gap-4 lg:pt-6">
            <MachineSettings step={step} />
            {step.timeSeconds !== null && step.timeSeconds > 0 && <StepTimer key={step.id} seconds={step.timeSeconds} />}
          </div>
        </div>
      </main>

      <nav aria-label="Cambiar de paso" className="pb-safe flex gap-3 border-t border-line bg-cream px-5 pt-3 md:px-10">
        <button type="button" onClick={previous} disabled={index === 0} className={`${NAV_BUTTON} bg-surface text-ink`}>
          <IconChevronLeft />
          Anterior
        </button>
        <button type="button" onClick={next} className={`${NAV_BUTTON} bg-terracotta text-on-terracotta`}>
          {isLast ? "Terminar" : "Siguiente"}
          {isLast ? <IconCheck /> : <IconChevronRight />}
        </button>
      </nav>
    </div>
  );
}

function FinishedScreen({ recipeId, title, onRestart }: { recipeId: string; title: string; onRestart: () => void }) {
  return (
    <div className="pt-safe pb-safe fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-cream px-6 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-sage text-surface">
        <IconCheck size={48} strokeWidth={2.5} />
      </span>
      <h1 className="font-display text-4xl font-bold text-balance">¡Listo! {title}</h1>
      <p className="text-lg text-muted">Has completado todos los pasos.</p>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <Link
          href={`/recipes/${recipeId}`}
          className="flex h-16 items-center justify-center rounded-full bg-terracotta text-xl font-semibold text-on-terracotta"
        >
          Volver a la receta
        </Link>
        <button type="button" onClick={onRestart} className="h-16 rounded-full bg-surface text-xl font-semibold">
          Empezar de nuevo
        </button>
      </div>
    </div>
  );
}
