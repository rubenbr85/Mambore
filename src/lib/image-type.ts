// Detección del tipo real de una imagen por sus primeros bytes. Función pura:
// el tipo que declara el navegador no es de fiar.
export type ImageType = { contentType: string; extension: string };

const JPEG: ImageType = { contentType: "image/jpeg", extension: "jpg" };
const PNG: ImageType = { contentType: "image/png", extension: "png" };
const WEBP: ImageType = { contentType: "image/webp", extension: "webp" };

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP_MARK = [0x57, 0x45, 0x42, 0x50];
const WEBP_MARK_OFFSET = 8;

function hasBytesAt(bytes: Uint8Array, expected: number[], offset = 0): boolean {
  return expected.every((value, index) => bytes[offset + index] === value);
}

/** JPEG, PNG o WebP; null si es cualquier otra cosa. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (hasBytesAt(bytes, JPEG_SIGNATURE)) {
    return JPEG;
  }
  if (hasBytesAt(bytes, PNG_SIGNATURE)) {
    return PNG;
  }
  if (hasBytesAt(bytes, RIFF) && hasBytesAt(bytes, WEBP_MARK, WEBP_MARK_OFFSET)) {
    return WEBP;
  }
  return null;
}
