# Mambore

PWA de recetas guiadas paso a paso para robot de cocina (móvil / iPad).

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind 4 · Prisma 7 ·
PostgreSQL en Neon · Auth.js v5 (Google) · Vitest · Vercel.


## Puesta en marcha

Requiere Node 20.9 o superior (Vercel usa Node 22).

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

### 4. Fotos en Vercel Blob

1. En Vercel → **Storage**, crea un almacén Blob **público** y conéctalo al proyecto, marcando la
   opción de añadir el token de lectura/escritura.
2. Copia `BLOB_READ_WRITE_TOKEN` a tu `.env` local.

> Al superar los límites del plan gratuito (1 GB, 10 GB de transferencia al mes) Vercel bloquea el
> acceso al almacén durante 30 días.

### 5. Variables y migración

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

## Pantallas

| Ruta | Qué es |
|---|---|
| `/` | Buscador (sin tildes), filtros por dificultad y tiempo, rejilla de recetas |
| `/recipes/{id}` | Foto, dificultad, tiempo, ingredientes marcables y botón **Empezar receta** |
| `/recipes/{id}/cook` | **Modo guiado** a pantalla completa: paso grande, sus ingredientes (si los tiene relacionados), jarra, cuchilla, velocidad, temperatura, potencia, temporizador con aviso sonoro y vibración, pantalla siempre encendida, deslizar o flechas para cambiar de paso |
| `/recipes/new`, `/recipes/{id}/edit` | Formulario de receta (solo editores) |
| `/login` | Entrar con Google / cuenta |

Diseño mobile/iPad first con modo oscuro según el sistema. Los tokens de color y tipografía
están en `src/app/globals.css`.

### PWA

- Manifest en `src/app/manifest.ts`, iconos en `public/icons/` (se regeneran desde
  `public/icon.svg` con `node scripts/generate-icons.mjs`).
- Service worker propio en `public/sw.js`, registrado solo en producción: las recetas ya
  abiertas se pueden seguir cocinando sin conexión.

### Caché de datos

Las páginas leen con `'use cache'` (`src/lib/data/recipes.ts`) y los endpoints de escritura
invalidan las etiquetas `recipes` y `recipe:{id}` (`src/lib/data/invalidate.ts`).

## API

Lectura pública; escritura solo para editores (401 si no hay sesión autorizada).

| Método y ruta | Descripción |
|---|---|
| `GET /api/recipes?q=&difficultyId=&maxTime=` | Listado ligero. `q` busca en título, descripción e ingredientes sin distinguir tildes ni mayúsculas |
| `GET /api/recipes/{id}` | Detalle con ingredientes y pasos ordenados |
| `POST /api/recipes` | Crea receta + ingredientes + pasos (201) |
| `PUT /api/recipes/{id}` | Reemplaza la receta entera; los pasos reciben ids nuevos |
| `DELETE /api/recipes/{id}` | Borra en cascada (204) |
| `POST /api/recipes/{id}/steps` | Añade un paso; sin `stepNumber` va al final, en una posición ocupada desplaza los siguientes |
| `PUT /api/recipes/{id}/steps/{stepId}` | Modifica campos; con `stepNumber` mueve el paso y reordena |
| `DELETE /api/recipes/{id}/steps/{stepId}` | Borra el paso y compacta la numeración (204) |
| `POST /api/images` | Sube una foto (multipart, campo `file`; JPEG, PNG o WebP, máx. 4 MB) y devuelve `{ "url" }` para usarla en `imageUrl` (201) |
| `GET /api/difficulties` | Tabla maestra de dificultades |

En `POST` y `PUT` de receta, cada paso admite `ingredientPositions` (opcional): las posiciones 1..n
de sus ingredientes en la lista `ingredients` de esa misma petición. En las respuestas, cada paso
trae `ingredients` con los ingredientes relacionados. Los endpoints de un solo paso no cambian esa relación.

Los pasos de una receta siempre quedan numerados 1..n sin huecos. Validaciones: `speed` y `power`
0-12, `timeSeconds` ≥ 0, `stepNumber` ≥ 1. Errores con el formato
`{ "error": { "code", "message", "details"? } }` (400 / 401 / 404 / 500).

Ejemplo de alta:

```json
POST /api/recipes
{
  "title": "Crema de calabaza",
  "description": "Suave y rápida",
  "difficultyId": 1,
  "totalTimeMinutes": 30,
  "ingredients": [{ "rawText": "500 g de calabaza", "normalized": "calabaza" }],
  "steps": [
    { "stepNumber": 1, "description": "Trocear", "speed": 5, "timeSeconds": 10,
      "ingredientPositions": [1] },
    { "stepNumber": 2, "description": "Cocinar", "jar": "Principal", "blade": "Picadora",
      "speed": 1, "temperature": 100, "power": 8, "timeSeconds": 1200 }
  ]
}
```

## Modelo de datos

| Tabla | Contenido |
|---|---|
| `difficulties` | Tabla maestra: Fácil, Media, Difícil (insertadas por la migración) |
| `recipes` | Receta: título, descripción, imagen/URL de referencia opcionales, dificultad, tiempo total |
| `ingredients` | Texto libre (`raw_text`), forma normalizada opcional y posición |
| `steps` | Paso numerado (`step_number` único por receta) y configuración de máquina opcional: jarra, cuchilla, velocidad, temperatura, potencia, tiempo |
| `step_ingredients` | Ingredientes relacionados con cada paso (opcional) |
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
   `AUTH_GOOGLE_SECRET` y `BLOB_READ_WRITE_TOKEN` (se añade al conectar el almacén Blob).
3. *Install command*: `npm install --legacy-peer-deps`.
4. Las migraciones se aplican aparte con `npm run db:deploy` (con `DIRECT_URL` de producción),
   no en cada build.
