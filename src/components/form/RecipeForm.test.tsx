// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyFormState } from "@/lib/recipe-form";
import { MockImage } from "../../../test/dom";
import { OWN_IMAGE_URL, imageFile } from "../../../test/factories";

const push = vi.fn();
const refresh = vi.fn();
const saveRecipe = vi.fn();
const uploadImage = vi.fn();
const resizeImage = vi.fn();

vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }));
vi.mock("next/image", () => ({ default: MockImage }));
vi.mock("@/lib/api-client", () => ({
  saveRecipe: (payload: unknown, id?: string) => saveRecipe(payload, id),
  uploadImage: (file: File) => uploadImage(file),
  deleteRecipe: vi.fn(),
}));
vi.mock("@/lib/resize-image", () => ({ resizeImage: (file: File) => resizeImage(file) }));

const { RecipeForm } = await import("@/components/form/RecipeForm");

const DIFFICULTIES = [
  { id: 1, code: "EASY", name: "Fácil" },
  { id: 2, code: "MEDIUM", name: "Media" },
  { id: 3, code: "HARD", name: "Difícil" },
];

function renderForm(recipeId?: string, imageUrl = "") {
  return render(<RecipeForm initial={{ ...emptyFormState(1), imageUrl }} difficulties={DIFFICULTIES} recipeId={recipeId} />);
}

async function fillMinimalRecipe() {
  await userEvent.type(screen.getByLabelText("Título"), "Crema de calabaza");
  await userEvent.type(screen.getByLabelText(/Tiempo total/), "30");
  await userEvent.type(screen.getByLabelText("Ingrediente 1"), "500 g de calabaza");
  await userEvent.type(screen.getByLabelText("Qué hay que hacer"), "Trocear");
}

const RESIZED = imageFile();

async function pickPhoto() {
  await userEvent.upload(screen.getByLabelText("Elegir foto"), imageFile(undefined, "original.jpg"));
}

function cameraInput(): HTMLInputElement {
  return screen.getByLabelText("Hacer foto con la cámara");
}

async function takePhoto() {
  await userEvent.upload(cameraInput(), imageFile(undefined, "camara.jpg"));
}

function previewSrc(): string | null | undefined {
  return screen.queryByAltText("Vista previa de la foto")?.getAttribute("src");
}

beforeEach(() => {
  vi.resetAllMocks();
  resizeImage.mockResolvedValue(RESIZED);
  uploadImage.mockResolvedValue({ ok: true, url: OWN_IMAGE_URL });
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  cleanup();
});

describe("RecipeForm", () => {
  it("whenSubmit_givenValidNewRecipe_thenPostsPayloadAndNavigatesToDetail", async () => {
    // Given
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r1" } });
    renderForm();
    await fillMinimalRecipe();
    await userEvent.click(screen.getByRole("radio", { name: "Media" }));
    // When
    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));
    // Then
    const [payload, id] = saveRecipe.mock.calls[0];
    expect(id).toBeUndefined();
    expect(payload).toEqual(
      expect.objectContaining({ title: "Crema de calabaza", difficultyId: 2, totalTimeMinutes: 30 }),
    );
    expect(payload.ingredients).toEqual([{ rawText: "500 g de calabaza", normalized: null }]);
    expect(payload.steps[0]).toEqual(expect.objectContaining({ stepNumber: 1, description: "Trocear" }));
    expect(push).toHaveBeenCalledWith("/recipes/r1");
    expect(refresh).toHaveBeenCalled();
  });

  it("whenSubmit_givenExistingRecipe_thenSavesWithIdAndEditLabel", async () => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r9" } });
    renderForm("r9");

    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(saveRecipe.mock.calls[0][1]).toBe("r9");
  });

  it("whenSubmit_givenApiValidationError_thenShowsBannerAndFieldErrorWithoutNavigating", async () => {
    saveRecipe.mockResolvedValue({ ok: false, message: "Datos no válidos", fieldErrors: { title: ["El título es obligatorio"] } });
    renderForm();

    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));

    expect(screen.getByRole("alert").textContent).toContain("Revisa los campos marcados");
    expect(screen.getByText("El título es obligatorio")).toBeTruthy();
    expect(screen.getByLabelText("Título").getAttribute("aria-invalid")).toBe("true");
    expect(push).not.toHaveBeenCalled();
  });

  it("whenAddStep_givenOneStep_thenTwoNumberedSteps", async () => {
    renderForm();

    await userEvent.click(screen.getByRole("button", { name: "Añadir paso" }));

    expect(screen.getAllByLabelText("Qué hay que hacer")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Eliminar paso 2" })).toBeTruthy();
  });

  it("whenMoveStepDown_givenTwoSteps_thenOrderInPayloadChanges", async () => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r1" } });
    renderForm();
    await userEvent.type(screen.getByLabelText("Qué hay que hacer"), "Primero");
    await userEvent.click(screen.getByRole("button", { name: "Añadir paso" }));
    await userEvent.type(screen.getAllByLabelText("Qué hay que hacer")[1], "Segundo");

    await userEvent.click(screen.getByRole("button", { name: "Bajar paso 1" }));
    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));

    const steps = saveRecipe.mock.calls[0][0].steps;
    expect(steps.map((s: { description: string }) => s.description)).toEqual(["Segundo", "Primero"]);
    expect(steps.map((s: { stepNumber: number }) => s.stepNumber)).toEqual([1, 2]);
  });

  it("whenRemoveIngredient_givenOne_thenNoIngredientInputs", async () => {
    renderForm();

    await userEvent.click(screen.getByRole("button", { name: "Quitar ingrediente 1" }));

    expect(screen.queryByLabelText("Ingrediente 1")).toBeNull();
  });

  it("whenSpeedStepper_givenEmpty_thenPlusStartsAtZeroAndRespectsMax", async () => {
    renderForm();
    const plus = screen.getByRole("button", { name: "Subir velocidad" });

    await userEvent.click(plus);
    expect((screen.getByLabelText(/^Velocidad/) as HTMLInputElement).value).toBe("0");

    await userEvent.clear(screen.getByLabelText(/^Velocidad/));
    await userEvent.type(screen.getByLabelText(/^Velocidad/), "12");
    expect((plus as HTMLButtonElement).disabled).toBe(true);
  });

  it("whenRender_givenEditMode_thenShowsDeleteButton", () => {
    renderForm("r9");

    const deleteSection = screen.getByRole("button", { name: "Eliminar receta" });
    expect(within(deleteSection.parentElement as HTMLElement).getByText("Eliminar receta")).toBeTruthy();
  });

  it("whenRender_givenNewMode_thenNoDeleteButton", () => {
    renderForm();

    expect(screen.queryByRole("button", { name: "Eliminar receta" })).toBeNull();
  });
});

describe("RecipeForm step ingredients", () => {
  async function savedPositions(): Promise<number[]> {
    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));
    return saveRecipe.mock.calls[0][0].steps[0].ingredientPositions;
  }

  beforeEach(() => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r1" } });
  });

  it("whenRender_givenNoWrittenIngredients_thenNoPicker", () => {
    renderForm();

    expect(screen.queryByRole("group", { name: /Ingredientes del paso/ })).toBeNull();
  });

  it("whenCheckIngredient_givenWrittenOne_thenPayloadLinksIt", async () => {
    renderForm();
    await fillMinimalRecipe();

    await userEvent.click(screen.getByRole("checkbox", { name: "500 g de calabaza" }));

    expect((screen.getByRole("checkbox", { name: "500 g de calabaza" }) as HTMLInputElement).checked).toBe(true);
    expect(await savedPositions()).toEqual([1]);
  });

  it("whenUncheckIngredient_givenCheckedOne_thenPayloadDoesNotLinkIt", async () => {
    renderForm();
    await fillMinimalRecipe();

    await userEvent.click(screen.getByRole("checkbox", { name: "500 g de calabaza" }));
    await userEvent.click(screen.getByRole("checkbox", { name: "500 g de calabaza" }));

    expect(await savedPositions()).toEqual([]);
  });

  it("whenRemoveIngredient_givenCheckedOne_thenPayloadDoesNotLinkIt", async () => {
    renderForm();
    await fillMinimalRecipe();

    await userEvent.click(screen.getByRole("checkbox", { name: "500 g de calabaza" }));
    await userEvent.click(screen.getByRole("button", { name: "Quitar ingrediente 1" }));

    expect(await savedPositions()).toEqual([]);
  });
});

describe("RecipeForm photo", () => {
  it("whenPickPhoto_givenReadableImage_thenPreviewsWithoutUploading", async () => {
    renderForm();

    await pickPhoto();

    expect(previewSrc()).toBe("blob:preview");
    expect(screen.getByText("Cambiar foto")).toBeTruthy();
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it("whenSubmit_givenNewPhoto_thenUploadsResizedFileAndSavesItsUrl", async () => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r1" } });
    renderForm();
    await pickPhoto();

    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));

    expect(uploadImage).toHaveBeenCalledWith(RESIZED);
    expect(saveRecipe.mock.calls[0][0].imageUrl).toBe(OWN_IMAGE_URL);
  });

  it("whenSubmit_givenUntouchedExistingPhoto_thenKeepsUrlWithoutUploading", async () => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r9" } });
    renderForm("r9", "https://img.example.com/a.jpg");

    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(uploadImage).not.toHaveBeenCalled();
    expect(saveRecipe.mock.calls[0][0].imageUrl).toBe("https://img.example.com/a.jpg");
  });

  it("whenRemovePhoto_givenExistingPhoto_thenSavesNull", async () => {
    saveRecipe.mockResolvedValue({ ok: true, recipe: { id: "r9" } });
    renderForm("r9", OWN_IMAGE_URL);

    await userEvent.click(screen.getByRole("button", { name: "Quitar foto" }));
    await userEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(previewSrc()).toBeUndefined();
    expect(saveRecipe.mock.calls[0][0].imageUrl).toBeNull();
  });

  it("whenSubmit_givenUploadFailure_thenShowsErrorWithoutSaving", async () => {
    uploadImage.mockResolvedValue({ ok: false, message: "La foto está vacía" });
    renderForm();
    await pickPhoto();

    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));

    expect(screen.getByRole("alert").textContent).toContain("La foto está vacía");
    expect(saveRecipe).not.toHaveBeenCalled();
    expect(previewSrc()).toBe("blob:preview");
  });

  it("whenRetrySubmit_givenPhotoAlreadyUploaded_thenDoesNotUploadAgain", async () => {
    saveRecipe.mockResolvedValueOnce({ ok: false, message: "Error 500", fieldErrors: {} });
    saveRecipe.mockResolvedValueOnce({ ok: true, recipe: { id: "r1" } });
    renderForm();
    await pickPhoto();

    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));
    await userEvent.click(screen.getByRole("button", { name: "Crear receta" }));

    expect(uploadImage).toHaveBeenCalledTimes(1);
    expect(saveRecipe.mock.calls[1][0].imageUrl).toBe(OWN_IMAGE_URL);
  });

  it("whenPickPhoto_givenUnreadableImage_thenShowsMessageWithoutPreview", async () => {
    resizeImage.mockRejectedValue(new Error("decode"));
    renderForm();

    await pickPhoto();

    expect(screen.getByText(/No se puede leer esta foto/)).toBeTruthy();
    expect(previewSrc()).toBeUndefined();
  });

  it("whenPickPhoto_givenStillPreparing_thenSaveDisabled", async () => {
    resizeImage.mockReturnValue(new Promise(() => {}));
    renderForm();

    await pickPhoto();

    expect((screen.getByRole("button", { name: "Crear receta" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("whenRender_givenPhotoField_thenOnlyCameraInputHasCapture", () => {
    renderForm();

    expect(cameraInput().getAttribute("capture")).toBe("environment");
    expect(screen.getByLabelText("Elegir foto").hasAttribute("capture")).toBe(false);
  });

  it("whenRender_givenNoPhoto_thenGalleryLabelOnlyOnTouchAndAddLabelOnlyOnMouse", () => {
    renderForm();

    expect(screen.getByText("Elegir de la galería").className).toBe("hidden pointer-coarse:inline");
    expect(screen.getByText("Añadir foto").className).toBe("pointer-coarse:hidden");
  });

  it("whenTakePhoto_givenCameraImage_thenPreviewsWithoutUploading", async () => {
    renderForm();

    await takePhoto();

    expect(resizeImage).toHaveBeenCalledWith(expect.objectContaining({ name: "camara.jpg" }));
    expect(previewSrc()).toBe("blob:preview");
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it("whenClickTakePhoto_givenCameraButton_thenOpensCameraInput", async () => {
    renderForm();
    const openCamera = vi.spyOn(cameraInput(), "click");
    const openGallery = vi.spyOn(screen.getByLabelText("Elegir foto"), "click");

    await userEvent.click(screen.getByRole("button", { name: "Hacer foto" }));

    expect(openCamera).toHaveBeenCalledTimes(1);
    expect(openGallery).not.toHaveBeenCalled();
  });

  it("whenTakePhoto_givenStillPreparing_thenBothPhotoButtonsDisabled", async () => {
    resizeImage.mockReturnValue(new Promise(() => {}));
    renderForm();

    await takePhoto();

    expect((screen.getByRole("button", { name: "Hacer foto" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Preparando…" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
