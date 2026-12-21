import { useRef, type PointerEvent } from "react";
import { detectSwipe } from "@/lib/swipe";

export type SwipeHandlers = {
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
};

/** Gestos de deslizar: a la izquierda → onLeft (siguiente), a la derecha → onRight (anterior). */
export function useSwipe(onLeft: () => void, onRight: () => void): SwipeHandlers {
  const origin = useRef<{ x: number; y: number } | null>(null);

  return {
    onPointerDown: (event) => {
      origin.current = { x: event.clientX, y: event.clientY };
    },
    onPointerUp: (event) => {
      const start = origin.current;
      origin.current = null;
      if (!start) {
        return;
      }
      const direction = detectSwipe(event.clientX - start.x, event.clientY - start.y);
      if (direction === "left") {
        onLeft();
      }
      if (direction === "right") {
        onRight();
      }
    },
    onPointerCancel: () => {
      origin.current = null;
    },
  };
}
