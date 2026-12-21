@AGENTS.md

# Mambore

PWA de recetas guiadas (Next.js 16 + Prisma 7 + Neon + Auth.js v5). Ver `README.md` y los prompts de
cada paso en `docs/`.

## Commits

- Este proyecto **no tiene ID de Redmine**: los textos de commit siguen la convención `commit-text`
  (`<tipo>: <emoji> <descripción en español, imperativo, minúscula inicial>`, ≤ 72 caracteres)
  pero **sin el sufijo `(#id)`**.

## Notas

- Instalar dependencias con `npm install --legacy-peer-deps` (fallo de npm 10 con los peers de
  `eslint-config-next`).
- Antes de cerrar un cambio: `npm test`, `npm run lint` y `npm run build`.
