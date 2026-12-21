// Reglas puras de numeración de pasos: siempre 1..n sin huecos.

/**
 * Posición de un paso nuevo en una receta con `count` pasos.
 * Sin número → al final. Por encima del final → al final.
 */
export function resolveInsertPosition(requested: number | undefined, count: number): number {
  const end = count + 1;
  if (requested === undefined || requested > end) {
    return end;
  }
  return Math.max(1, requested);
}

/** Posición destino al mover un paso existente: acotada a [1, count]. */
export function resolveMovePosition(requested: number, count: number): number {
  return Math.min(Math.max(1, requested), Math.max(1, count));
}
