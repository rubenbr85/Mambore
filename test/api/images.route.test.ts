import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UnauthorizedError } from "@/lib/auth/require-editor";
import { ValidationError } from "@/lib/http/errors";
import { OWN_IMAGE_URL, imageFile } from "../factories";
import { rawRequest } from "./route-helpers";

const requireEditor = vi.fn();
const uploadRecipeImage = vi.fn();

vi.mock("@/lib/auth/require-editor", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth/require-editor")>()),
  requireEditor: () => requireEditor(),
}));
vi.mock("@/services/image.service", () => ({ uploadRecipeImage: (file: File) => uploadRecipeImage(file) }));
vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));

const { POST } = await import("@/app/api/images/route");

function formRequest(value: File | string | null): NextRequest {
  const body = new FormData();
  body.append("otro", "x");
  if (value !== null) {
    body.append("file", value);
  }
  return new NextRequest("http://localhost/api/images", { method: "POST", body });
}

beforeEach(() => {
  vi.resetAllMocks();
  requireEditor.mockResolvedValue("ana@x.com");
  uploadRecipeImage.mockResolvedValue(OWN_IMAGE_URL);
});

describe("POST /api/images", () => {
  it("whenPost_givenEditorAndFile_then201WithUrl", async () => {
    const response = await POST(formRequest(imageFile()));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ url: OWN_IMAGE_URL });
    expect(uploadRecipeImage.mock.calls[0][0].name).toBe("foto.jpg");
  });

  it("whenPost_givenNoEditor_then401WithoutUploading", async () => {
    requireEditor.mockRejectedValue(new UnauthorizedError());

    const response = await POST(formRequest(imageFile()));

    expect(response.status).toBe(401);
    expect(uploadRecipeImage).not.toHaveBeenCalled();
  });

  it.each([null, "texto"])("whenPost_givenNoFile_then400WithoutUploading (%s)", async (value) => {
    const response = await POST(formRequest(value));

    expect(response.status).toBe(400);
    expect(uploadRecipeImage).not.toHaveBeenCalled();
  });

  it("whenPost_givenBodyThatIsNotFormData_then400", async () => {
    const response = await POST(rawRequest("/api/images", "POST", "{}"));

    expect(response.status).toBe(400);
    expect(uploadRecipeImage).not.toHaveBeenCalled();
  });

  it("whenPost_givenInvalidImage_then400WithMessage", async () => {
    uploadRecipeImage.mockRejectedValue(new ValidationError("La foto está vacía"));

    const response = await POST(formRequest(imageFile()));

    expect(response.status).toBe(400);
    expect((await response.json()).error.message).toBe("La foto está vacía");
  });
});
