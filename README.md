# Mambore

PWA de recetas guiadas paso a paso para robot de cocina (móvil / iPad).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 · Prisma 7 ·
PostgreSQL en Neon · Auth.js v5 (Google) · Vitest · Vercel.


## Puesta en marcha

### 1. Dependencias

```bash
npm install --legacy-peer-deps
```

> `--legacy-peer-deps` evita un fallo de npm 10 al resolver los peers de `eslint-config-next` con ESLint 10.

### 2. Base de datos en Neon (gratis)

1. Crea una cuenta en <https://neon.tech> y un proyecto (región cercana, p. ej. `eu-central-1`).
2. En **Connect**, copia dos cadenas:
   - **Pooled** (host con `-pooler`) → `DATABASE_URL`. La usa la app: en serverless cada invocación
     abre conexiones y el pooler (PgBouncer) evita agotar el límite.
   - **Direct** (sin `-pooler`) → `DIRECT_URL`. La usa Prisma CLI: las migraciones necesitan una
     sesión directa.

### 3. Login con Google

1. <https://console.cloud.google.com> → APIs y servicios → Credenciales → **Crear ID de cliente OAuth**
   (tipo *Aplicación web*).
2. URI de redirección autorizados:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<tu-app>.vercel.app/api/auth/callback/google`
3. Copia el ID y el secreto a `AUTH_GOOGLE_ID` y `AUTH_GOOGLE_SECRET`.
4. `npx auth secret` genera `AUTH_SECRET`.

### 4. Variables y migración

```bash
cp .env.example .env        # y rellena los valores
npm run db:migrate          # aplica prisma/migrations (tablas + unaccent + dificultades)
npm run db:seed             # añade a la lista blanca los emails de SEED_EDITOR_EMAILS
npm run db:studio           # opcional: explorar datos
npm run dev                 # http://localhost:3000
```

## Permisos

- **Ver recetas:** público, sin login.
- **Crear / editar / importar:** solo cuentas Google cuyo email esté en la tabla `allowed_editors`.
  Una cuenta fuera de la lista no puede ni iniciar sesión. Para dar acceso a alguien:
  añádelo a `SEED_EDITOR_EMAILS` y `npm run db:seed`, o inserta la fila desde Prisma Studio.
- Los route handlers de escritura llaman a `requireEditor()` (`src/lib/auth/require-editor.ts`),
  que vuelve a consultar la lista: quitar un email surte efecto aunque su sesión siga abierta.

## Modelo de datos

| Tabla | Contenido |
|---|---|
| `difficulties` | Tabla maestra: Fácil, Media, Difícil (insertadas por la migración) |
| `recipes` | Receta: título, descripción, imagen/URL de referencia opcionales, dificultad, tiempo total |
| `ingredients` | Texto libre (`raw_text`), forma normalizada opcional y posición |
| `steps` | Paso numerado (`step_number` único por receta) y configuración de máquina opcional: jarra, cuchilla, velocidad, temperatura, potencia, tiempo |
| `allowed_editors` | Lista blanca de emails de Google |

La extensión `unaccent` queda activada para que la búsqueda ignore tildes.

## Estructura

```
prisma/            schema.prisma, migrations/, seed.ts
prisma.config.ts   configuración de Prisma CLI (usa DIRECT_URL)
src/
├── app/           rutas (App Router) y route handlers en app/api
├── components/    componentes React
├── services/      lógica de negocio sobre Prisma (Paso 2)
├── lib/           prisma.ts (cliente singleton), auth/
├── types/         DTOs
├── hooks/         hooks de cliente
├── generated/     cliente Prisma generado (no versionado)
└── auth.ts        configuración de Auth.js
```

## Scripts

| Script | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | `prisma generate` + build de producción |
| `npm test` | Tests unitarios (Vitest) |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Crea/aplica migraciones en desarrollo |
| `npm run db:deploy` | Aplica migraciones pendientes (producción) |
| `npm run db:seed` | Siembra la lista blanca de editores |
| `npm run db:studio` | Prisma Studio |

## Despliegue en Vercel

1. Importa el repositorio en Vercel.
2. Variables de entorno: `DATABASE_URL`, `DIRECT_URL`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`,
   `AUTH_GOOGLE_SECRET`.
3. *Install command*: `npm install --legacy-peer-deps`.
4. Las migraciones se aplican aparte con `npm run db:deploy` (con `DIRECT_URL` de producción),
   no en cada build.
