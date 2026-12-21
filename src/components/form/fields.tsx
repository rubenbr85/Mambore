// Piezas de formulario compartidas: etiqueta + control + error, con objetivos táctiles grandes.
import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from "react";

export const INPUT_CLASS =
  "w-full min-w-0 rounded-2xl border border-line bg-surface px-4 text-lg placeholder:text-muted/70 focus:border-terracotta focus:outline-none aria-[invalid=true]:border-clay";

export function FieldError({ id, messages }: { id: string; messages?: string[] }) {
  if (!messages || messages.length === 0) {
    return null;
  }
  return (
    <p id={id} className="text-[0.95rem] font-medium text-clay">
      {messages[0]}
    </p>
  );
}

type FieldProps = { id: string; label: string; hint?: string; errors?: string[]; children: ReactNode };

export function Field({ id, label, hint, errors, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="font-semibold">
        {label}
        {hint && <span className="ml-2 font-normal text-muted">{hint}</span>}
      </label>
      {children}
      <FieldError id={`${id}-error`} messages={errors} />
    </div>
  );
}

export function TextInput({ invalid, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={`h-14 ${INPUT_CLASS}`}
    />
  );
}

export function TextArea({ invalid, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${props.id}-error` : undefined}
      className={`min-h-28 py-3 leading-snug ${INPUT_CLASS}`}
    />
  );
}

export function FormSection({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-2xl font-semibold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
