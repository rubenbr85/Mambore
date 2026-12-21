/** Segundos → "m:ss" (o "h:mm:ss" si pasa de una hora). Null si no hay valor. */
export function formatDuration(seconds: number | null | undefined): string | null {
  if (seconds === null || seconds === undefined || seconds < 0) {
    return null;
  }
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${secs}`;
  }
  return `${minutes}:${secs}`;
}

/** Minutos → "45 min", "1 h", "1 h 15 min". */
export function formatMinutes(minutes: number): string {
  const safe = Math.max(0, Math.floor(minutes));
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  if (hours === 0) {
    return `${rest} min`;
  }
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

/** Temperatura en °C, o null si el paso no la indica. */
export function formatTemperature(celsius: number | null | undefined): string | null {
  if (celsius === null || celsius === undefined) {
    return null;
  }
  return `${celsius} °C`;
}
