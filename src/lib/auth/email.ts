/**
 * Normaliza un email para compararlo con la lista blanca: recorta espacios
 * y pasa a minúsculas. Devuelve null si no hay email utilizable.
 */
export function normalizeEmail(email: string | null | undefined): string | null {
  if (!email) {
    return null;
  }
  const normalized = email.trim().toLowerCase();
  return normalized === "" ? null : normalized;
}

/**
 * Convierte una lista separada por comas (p. ej. SEED_EDITOR_EMAILS) en
 * emails normalizados, sin vacíos ni duplicados.
 */
export function parseEmailList(raw: string | null | undefined): string[] {
  if (!raw) {
    return [];
  }
  const emails: string[] = [];
  for (const part of raw.split(",")) {
    const email = normalizeEmail(part);
    if (email && !emails.includes(email)) {
      emails.push(email);
    }
  }
  return emails;
}
