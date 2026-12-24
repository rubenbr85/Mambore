import { NextResponse, type NextRequest } from "next/server";
import { requireEditor } from "@/lib/auth/require-editor";
import { ValidationError } from "@/lib/http/errors";
import { toErrorResponse } from "@/lib/http/responses";
import { uploadRecipeImage } from "@/services/image.service";

async function readImageFile(request: Request): Promise<File> {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    throw new ValidationError("Falta la foto en el campo 'file'");
  }
  return file;
}

/** POST /api/images — sube una foto (multipart, campo `file`) y devuelve su URL. Solo editores. */
export async function POST(request: NextRequest) {
  try {
    await requireEditor();
    const url = await uploadRecipeImage(await readImageFile(request));
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    return toErrorResponse(error);
  }
}
