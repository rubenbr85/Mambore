"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { Field, FormSection, TextArea, TextInput } from "@/components/form/fields";
import { IngredientsEditor } from "@/components/form/IngredientsEditor";
import { PhotoField } from "@/components/form/PhotoField";
import { StepsEditor } from "@/components/form/StepsEditor";
import { useRecipePhoto } from "@/hooks/useRecipePhoto";
import { deleteRecipe, saveRecipe, uploadImage, type FieldErrors } from "@/lib/api-client";
import { toRecipePayload, type RecipeFormState } from "@/lib/recipe-form";
import type { DifficultyDto } from "@/types/recipe";

type Props = { initial: RecipeFormState; difficulties: DifficultyDto[]; recipeId?: string };

type Status = { saving: boolean; message: string | null; errors: FieldErrors };

const IDLE: Status = { saving: false, message: null, errors: {} };

/** Formulario de crear/editar receta. Guarda contra la API y vuelve al detalle. */
export function RecipeForm({ initial, difficulties, recipeId }: Props) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [status, setStatus] = useState<Status>(IDLE);
  const photo = useRecipePhoto();
  const patch = (changes: Partial<RecipeFormState>) => setState((current) => ({ ...current, ...changes }));

  function showFailure(message: string, errors: FieldErrors) {
    setStatus({ saving: false, message, errors });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /** Sube la foto pendiente. La URL queda en el estado: reintentar el guardado no la sube otra vez. */
  async function uploadPendingPhoto(file: File): Promise<string | null> {
    const upload = await uploadImage(file);
    if (!upload.ok) {
      showFailure(upload.message, {});
      return null;
    }
    patch({ imageUrl: upload.url });
    photo.clear();
    return upload.url;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus({ ...IDLE, saving: true });
    const imageUrl = photo.pending ? await uploadPendingPhoto(photo.pending.file) : state.imageUrl;
    if (imageUrl === null) {
      return;
    }
    const result = await saveRecipe(toRecipePayload({ ...state, imageUrl }), recipeId);
    if (!result.ok) {
      showFailure(result.message, result.fieldErrors);
      return;
    }
    router.push(`/recipes/${result.recipe.id}`);
    router.refresh();
  }

  function removePhoto() {
    photo.clear();
    patch({ imageUrl: "" });
  }

  const photoField = (
    <PhotoField
      previewUrl={photo.pending?.previewUrl ?? (state.imageUrl || null)}
      preparing={photo.preparing}
      disabled={status.saving}
      errors={photo.error ? [photo.error] : status.errors.imageUrl}
      onPick={photo.pick}
      onRemove={removePhoto}
    />
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-10 pb-32">
      {status.message && <ErrorBanner message={status.message} />}
      <BasicFields state={state} errors={status.errors} difficulties={difficulties} photoField={photoField} onChange={patch} />
      <IngredientsEditor items={state.ingredients} errors={status.errors.ingredients} onChange={(ingredients) => patch({ ingredients })} />
      <StepsEditor items={state.steps} ingredients={state.ingredients} errors={status.errors.steps} onChange={(steps) => patch({ steps })} />
      {recipeId && <DeleteRecipe recipeId={recipeId} />}
      <SaveBar saving={status.saving} disabled={status.saving || photo.preparing} isNew={!recipeId} />
    </form>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-2xl border border-clay/40 bg-clay/10 p-4 font-medium text-clay">
      No se ha guardado. {message === "Datos no válidos" ? "Revisa los campos marcados." : message}
    </div>
  );
}

type BasicProps = {
  state: RecipeFormState;
  errors: FieldErrors;
  difficulties: DifficultyDto[];
  photoField: ReactNode;
  onChange: (changes: Partial<RecipeFormState>) => void;
};

function BasicFields({ state, errors, difficulties, photoField, onChange }: BasicProps) {
  return (
    <FormSection title="La receta">
      <Field id="title" label="Título" errors={errors.title}>
        <TextInput id="title" value={state.title} invalid={Boolean(errors.title)} onChange={(event) => onChange({ title: event.target.value })} placeholder="Crema de calabaza" />
      </Field>
      <Field id="description" label="Descripción" hint="opcional" errors={errors.description}>
        <TextArea id="description" value={state.description} onChange={(event) => onChange({ description: event.target.value })} placeholder="Suave, lista en media hora" />
      </Field>
      <DifficultyPicker value={state.difficultyId} difficulties={difficulties} errors={errors.difficultyId} onChange={(difficultyId) => onChange({ difficultyId })} />
      <Field id="totalTime" label="Tiempo total" hint="minutos" errors={errors.totalTimeMinutes}>
        <TextInput id="totalTime" inputMode="numeric" value={state.totalTimeMinutes} invalid={Boolean(errors.totalTimeMinutes)} onChange={(event) => onChange({ totalTimeMinutes: event.target.value.replace(/[^0-9]/g, "") })} placeholder="30" />
      </Field>
      {photoField}
      <Field id="referenceUrl" label="Enlace a la receta original" hint="opcional" errors={errors.referenceUrl}>
        <TextInput id="referenceUrl" type="url" inputMode="url" value={state.referenceUrl} invalid={Boolean(errors.referenceUrl)} onChange={(event) => onChange({ referenceUrl: event.target.value })} placeholder="https://" />
      </Field>
    </FormSection>
  );
}

function DifficultyPicker({ value, difficulties, errors, onChange }: { value: string; difficulties: DifficultyDto[]; errors?: string[]; onChange: (value: string) => void }) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 font-semibold">Dificultad</legend>
      <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-sunk p-1">
        {difficulties.map((difficulty) => {
          const selected = value === String(difficulty.id);
          return (
            <label key={difficulty.id} className={`flex h-12 cursor-pointer items-center justify-center rounded-xl font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-terracotta ${selected ? "bg-surface text-terracotta shadow-sm" : "text-muted"}`}>
              <input type="radio" name="difficulty" value={difficulty.id} checked={selected} onChange={() => onChange(String(difficulty.id))} className="sr-only" />
              {difficulty.name}
            </label>
          );
        })}
      </div>
      {errors && <p className="font-medium text-clay">Elige una dificultad.</p>}
    </fieldset>
  );
}

function DeleteRecipe({ recipeId }: { recipeId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  async function onDelete() {
    if (!window.confirm("¿Eliminar esta receta? No se puede deshacer.")) {
      return;
    }
    const result = await deleteRecipe(recipeId);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    router.push("/");
    router.refresh();
  }
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-8">
      <button type="button" onClick={onDelete} className="h-14 self-start rounded-full border border-clay/50 px-6 font-semibold text-clay">
        Eliminar receta
      </button>
      {error && <p role="alert" className="font-medium text-clay">{error}</p>}
    </div>
  );
}

function SaveBar({ saving, disabled, isNew }: { saving: boolean; disabled: boolean; isNew: boolean }) {
  return (
    <div className="pb-safe fixed inset-x-0 bottom-0 z-20 border-t border-line bg-cream/95 px-5 pt-3 backdrop-blur md:px-8">
      <div className="mx-auto flex max-w-3xl gap-3">
        <button type="button" onClick={() => history.back()} className="h-14 rounded-full bg-surface px-6 text-lg font-semibold">
          Cancelar
        </button>
        <button type="submit" disabled={disabled} className="h-14 flex-1 rounded-full bg-terracotta text-lg font-semibold text-on-terracotta active:scale-[0.98] disabled:opacity-60">
          {saving ? "Guardando…" : isNew ? "Crear receta" : "Guardar cambios"}
        </button>
      </div>
    </div>
  );
}
