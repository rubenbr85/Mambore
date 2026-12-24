// Reduce la foto en el navegador antes de subirla: las de móvil pesan varios
// MB y las funciones de Vercel no admiten cuerpos de más de 4,5 MB.
const MAX_SIDE = 1600;
const JPEG_QUALITY = 0.82;

export type Size = { width: number; height: number };

/** Tamaño proporcional cuyo lado mayor no pasa de `max`. Nunca amplía. */
export function fitWithin(width: number, height: number, max: number): Size {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function drawScaled(bitmap: ImageBitmap): HTMLCanvasElement {
  const { width, height } = fitWithin(bitmap.width, bitmap.height, MAX_SIDE);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas no disponible");
  }
  // JPEG no tiene transparencia: sin fondo, saldría negra.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(bitmap, 0, 0, width, height);
  return canvas;
}

function toJpegFile(canvas: HTMLCanvasElement): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(new File([blob], "foto.jpg", { type: "image/jpeg" })) : reject(new Error("No se pudo generar el JPEG")),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });
}

/** Foto elegida → JPEG reducido. Falla si el navegador no sabe leer el formato. */
export async function resizeImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  try {
    return await toJpegFile(drawScaled(bitmap));
  } finally {
    bitmap.close();
  }
}
