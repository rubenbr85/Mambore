-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "difficulties" (
    "id" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL,

    CONSTRAINT "difficulties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "recipes" (
    "id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "reference_url" TEXT,
    "difficulty_id" INTEGER NOT NULL,
    "total_time_minutes" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "recipes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingredients" (
    "id" UUID NOT NULL,
    "recipe_id" UUID NOT NULL,
    "raw_text" TEXT NOT NULL,
    "normalized" TEXT,
    "position" INTEGER NOT NULL,

    CONSTRAINT "ingredients_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "steps" (
    "id" UUID NOT NULL,
    "recipe_id" UUID NOT NULL,
    "step_number" INTEGER NOT NULL,
    "description" TEXT NOT NULL,
    "jar" TEXT,
    "blade" TEXT,
    "speed" INTEGER,
    "temperature" INTEGER,
    "power" INTEGER,
    "time_seconds" INTEGER,

    CONSTRAINT "steps_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "allowed_editors" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "allowed_editors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "difficulties_code_key" ON "difficulties"("code");

-- CreateIndex
CREATE INDEX "recipes_difficulty_id_idx" ON "recipes"("difficulty_id");

-- CreateIndex
CREATE INDEX "ingredients_recipe_id_position_idx" ON "ingredients"("recipe_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "steps_recipe_id_step_number_key" ON "steps"("recipe_id", "step_number");

-- CreateIndex
CREATE UNIQUE INDEX "allowed_editors_email_key" ON "allowed_editors"("email");

-- AddForeignKey
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_difficulty_id_fkey" FOREIGN KEY ("difficulty_id") REFERENCES "difficulties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "steps" ADD CONSTRAINT "steps_recipe_id_fkey" FOREIGN KEY ("recipe_id") REFERENCES "recipes"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Extensión para búsquedas sin tildes ("limon" encuentra "limón"). Se usa en el Paso 2.
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Datos maestros de dificultad
INSERT INTO "difficulties" ("id", "code", "name", "sort_order") VALUES
    (1, 'EASY', 'Fácil', 1),
    (2, 'MEDIUM', 'Media', 2),
    (3, 'HARD', 'Difícil', 3)
ON CONFLICT ("id") DO NOTHING;
