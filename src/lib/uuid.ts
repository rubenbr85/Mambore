const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** true si el texto tiene forma de UUID (los ids de recetas y pasos lo son). */
export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}
