export const SWIPE_THRESHOLD_PX = 60;

export type SwipeDirection = "left" | "right" | null;

/**
 * Dirección de un gesto a partir del desplazamiento total. Solo cuenta si es
 * claramente horizontal (más horizontal que vertical) y supera el umbral.
 */
export function detectSwipe(deltaX: number, deltaY: number, threshold = SWIPE_THRESHOLD_PX): SwipeDirection {
  if (Math.abs(deltaX) < threshold || Math.abs(deltaX) <= Math.abs(deltaY)) {
    return null;
  }
  return deltaX < 0 ? "left" : "right";
}
