import Image from "next/image";
import { useRef, type ChangeEvent } from "react";
import { FieldError } from "@/components/form/fields";

type Props = {
  previewUrl: string | null;
  preparing: boolean;
  disabled: boolean;
  errors?: string[];
  onPick: (file: File) => void;
  onRemove: () => void;
};

const BUTTON_CLASS = "h-14 rounded-full border px-4 font-semibold sm:px-6 disabled:opacity-60";

/** Foto de la receta: se elige de la galería o se hace con la cámara. Se sube al guardar. */
export function PhotoField({ previewUrl, preparing, disabled, errors, onPick, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const locked = disabled || preparing;

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Sin vaciarlo, volver a elegir la misma foto no dispararía el evento.
    event.target.value = "";
    if (file) {
      onPick(file);
    }
  }

  return (
    <div role="group" aria-labelledby="photo-label" className="flex flex-col gap-2">
      <p id="photo-label" className="font-semibold">
        Foto <span className="ml-2 font-normal text-muted">opcional</span>
      </p>
      {previewUrl && (
        <div className="relative aspect-[4/3] w-full max-w-xs overflow-hidden rounded-2xl bg-surface-sunk">
          <Image src={previewUrl} alt="Vista previa de la foto" fill unoptimized sizes="320px" className="object-cover" />
        </div>
      )}
      <input ref={inputRef} type="file" accept="image/*" aria-label="Elegir foto" onChange={onFileChange} disabled={locked} className="hidden" />
      {/* Input aparte: con `capture` se abre la cámara y ya no se puede elegir de la galería. */}
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" aria-label="Hacer foto con la cámara" onChange={onFileChange} disabled={locked} className="hidden" />
      <div className="flex flex-wrap gap-2 sm:gap-3">
        {/* Solo en táctiles: en ordenador `capture` se ignora y abriría el mismo explorador. */}
        <button type="button" disabled={locked} onClick={() => cameraRef.current?.click()} className={`${BUTTON_CLASS} hidden border-line bg-surface pointer-coarse:block`}>
          Hacer foto
        </button>
        <button type="button" disabled={locked} onClick={() => inputRef.current?.click()} className={`${BUTTON_CLASS} border-line bg-surface`}>
          {preparing ? "Preparando…" : <PickLabel hasPhoto={Boolean(previewUrl)} />}
        </button>
        {previewUrl && (
          <button type="button" disabled={locked} onClick={onRemove} className={`${BUTTON_CLASS} border-clay/50 text-clay`}>
            Quitar foto
          </button>
        )}
      </div>
      <div role="status">
        <FieldError id="photo-error" messages={errors} />
      </div>
    </div>
  );
}

/** En táctiles convive con «Hacer foto», así que dice de dónde sale la foto. */
function PickLabel({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <>
      <span className="pointer-coarse:hidden">{hasPhoto ? "Cambiar foto" : "Añadir foto"}</span>
      <span className="hidden pointer-coarse:inline">Elegir de la galería</span>
    </>
  );
}
