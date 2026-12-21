// Genera los PNG de la PWA a partir de public/icon.svg.
// Uso: node scripts/generate-icons.mjs  (los PNG resultantes se versionan)
import { mkdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const svg = await readFile(new URL("../public/icon.svg", import.meta.url));
const outDir = new URL("../public/icons/", import.meta.url);
await mkdir(outDir, { recursive: true });

async function render(size, file) {
  await sharp(svg, { density: 512 }).resize(size, size).png().toFile(fileURLToPath(new URL(file, outDir)));
}

// Maskable: el sistema recorta en círculo/squircle; el dibujo debe caber en el 80 % central.
async function renderMaskable(size, file) {
  const inner = Math.round(size * 0.72);
  const icon = await sharp(svg, { density: 512 }).resize(inner, inner).png().toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: "#b5502c" } })
    .composite([{ input: icon, gravity: "center" }])
    .png()
    .toFile(fileURLToPath(new URL(file, outDir)));
}

await render(192, "icon-192.png");
await render(512, "icon-512.png");
// iOS no admite transparencia en el icono de inicio: fondo a sangre como el maskable.
await renderMaskable(180, "apple-touch-icon.png");
await renderMaskable(512, "maskable-512.png");
console.log("Iconos generados en public/icons/");
