// Filtros de la home reflejados en la URL (?q=&difficultyId=&maxTime=). Funciones puras.

export type HomeFilters = {
  q: string;
  difficultyId: number | null;
  maxTime: number | null;
};

export const TIME_OPTIONS = [15, 30, 60];

export const EMPTY_FILTERS: HomeFilters = { q: "", difficultyId: null, maxTime: null };

/** Href de la home para unos filtros (sin parámetros vacíos). */
export function buildHomeHref(filters: HomeFilters): string {
  const params = new URLSearchParams();
  const q = filters.q.trim();
  if (q) {
    params.set("q", q);
  }
  if (filters.difficultyId !== null) {
    params.set("difficultyId", String(filters.difficultyId));
  }
  if (filters.maxTime !== null) {
    params.set("maxTime", String(filters.maxTime));
  }
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

/** Pulsar un chip ya activo lo desactiva; pulsar otro lo selecciona. */
export function toggleValue(current: number | null, value: number): number | null {
  return current === value ? null : value;
}

function positiveIntOrNull(raw: string | string[] | undefined): number | null {
  if (typeof raw !== "string") {
    return null;
  }
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

/** searchParams de la página → filtros válidos (lo inválido se ignora, no rompe la home). */
export function parseHomeFilters(raw: { q?: string | string[]; difficultyId?: string | string[]; maxTime?: string | string[] }): HomeFilters {
  return {
    q: typeof raw.q === "string" ? raw.q.trim().slice(0, 100) : "",
    difficultyId: positiveIntOrNull(raw.difficultyId),
    maxTime: positiveIntOrNull(raw.maxTime),
  };
}

export function hasActiveFilters(filters: HomeFilters): boolean {
  return filters.q !== "" || filters.difficultyId !== null || filters.maxTime !== null;
}
