import { beforeEach, describe, expect, it, vi } from "vitest";
import { ValidationError } from "@/lib/http/errors";
import { OWN_IMAGE_URL, PNG_BYTES, imageFile } from "../../test/factories";

const put = vi.fn();
const del = vi.fn();
vi.mock("@vercel/blob", () => ({
  put: (...args: unknown[]) => put(...args),
  del: (url: string) => del(url),
}));

const { MAX_IMAGE_BYTES, deleteRecipeImage, uploadRecipeImage } = await import("@/services/image.service");

beforeEach(() => {
  vi.resetAllMocks();
  put.mockResolvedValue({ url: OWN_IMAGE_URL });
});

function jpegOfSize(size: number): File {
  const bytes = new Uint8Array(size);
  bytes.set([0xff, 0xd8, 0xff]);
  return new File([bytes], "foto.jpg");
}

describe("uploadRecipeImage", () => {
  it("whenUpload_givenJpeg_thenStoresPublicBlobAndReturnsUrl", async () => {
    const url = await uploadRecipeImage(imageFile());

    expect(url).toBe(OWN_IMAGE_URL);
    const [pathname, , options] = put.mock.calls[0];
    expect(pathname).toMatch(/^recipes\/[0-9a-f-]{36}\.jpg$/);
    expect(options).toEqual({ access: "public", contentType: "image/jpeg" });
  });

  it("whenUpload_givenPngDeclaredAsJpeg_thenUsesRealType", async () => {
    await uploadRecipeImage(imageFile(PNG_BYTES));

    expect(put.mock.calls[0][0]).toMatch(/\.png$/);
    expect(put.mock.calls[0][2].contentType).toBe("image/png");
  });

  it("whenUpload_givenExactMaxSize_thenAccepted", async () => {
    await expect(uploadRecipeImage(jpegOfSize(MAX_IMAGE_BYTES))).resolves.toBe(OWN_IMAGE_URL);
  });

  it("whenUpload_givenTooLarge_thenRejectedWithoutStoring", async () => {
    await expect(uploadRecipeImage(jpegOfSize(MAX_IMAGE_BYTES + 1))).rejects.toBeInstanceOf(ValidationError);
    expect(put).not.toHaveBeenCalled();
  });

  it("whenUpload_givenEmptyFile_thenRejectedWithoutStoring", async () => {
    await expect(uploadRecipeImage(imageFile([]))).rejects.toBeInstanceOf(ValidationError);
    expect(put).not.toHaveBeenCalled();
  });

  it("whenUpload_givenFakeImage_thenRejectedWithoutStoring", async () => {
    await expect(uploadRecipeImage(imageFile([1, 2, 3, 4]))).rejects.toBeInstanceOf(ValidationError);
    expect(put).not.toHaveBeenCalled();
  });

  it("whenUpload_givenBlobFailure_thenPropagates", async () => {
    put.mockRejectedValue(new Error("blob"));

    await expect(uploadRecipeImage(imageFile())).rejects.toThrow("blob");
  });
});

describe("deleteRecipeImage", () => {
  it("whenDelete_givenOwnUrl_thenDeletesBlob", async () => {
    await deleteRecipeImage(OWN_IMAGE_URL);

    expect(del).toHaveBeenCalledWith(OWN_IMAGE_URL);
  });

  it.each([null, "", "no-es-url", "https://img.example.com/recipes/a.jpg", "https://abc123.public.blob.vercel-storage.com/otros/a.jpg"])(
    "whenDelete_givenNotOwnUrl_thenIgnored (%s)",
    async (url) => {
      await deleteRecipeImage(url);

      expect(del).not.toHaveBeenCalled();
    },
  );

  it("whenDelete_givenBlobFailure_thenLogsWithoutThrowing", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    del.mockRejectedValue(new Error("blob"));

    await expect(deleteRecipeImage(OWN_IMAGE_URL)).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledTimes(1);
    log.mockRestore();
  });
});
