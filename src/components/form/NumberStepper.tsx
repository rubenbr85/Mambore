"use client";

type Props = {
  id: string;
  label: string;
  value: string;
  min: number;
  max: number;
  onChange: (value: string) => void;
};

/** Próximo valor al pulsar −/+ (vacío + "+" empieza en el mínimo; respeta límites). */
export function stepValue(value: string, delta: number, min: number, max: number): string {
  const current = value.trim() === "" ? null : Number(value);
  if (current === null || Number.isNaN(current)) {
    return delta > 0 ? String(min) : "";
  }
  return String(Math.min(max, Math.max(min, current + delta)));
}

const BUTTON = "flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl font-semibold active:scale-95 disabled:opacity-35";

/** Selector numérico táctil (−/+) con campo editable. Vacío = "sin indicar". */
export function NumberStepper({ id, label, value, min, max, onChange }: Props) {
  const numeric = value.trim() === "" ? null : Number(value);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
        <span className="ml-2 font-normal text-muted">
          {min}–{max}
        </span>
      </label>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Bajar ${label.toLowerCase()}`} className={BUTTON} disabled={numeric === null || numeric <= min} onClick={() => onChange(stepValue(value, -1, min, max))}>
          −
        </button>
        <input
          id={id}
          inputMode="numeric"
          value={value}
          onChange={(event) => onChange(event.target.value.replace(/[^0-9]/g, ""))}
          className="h-12 w-16 rounded-xl border border-line bg-surface text-center font-display text-2xl font-bold tabular-nums focus:border-terracotta focus:outline-none"
        />
        <button type="button" aria-label={`Subir ${label.toLowerCase()}`} className={BUTTON} disabled={numeric !== null && numeric >= max} onClick={() => onChange(stepValue(value, 1, min, max))}>
          +
        </button>
      </div>
    </div>
  );
}
