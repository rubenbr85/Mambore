-- CreateTable
CREATE TABLE "step_ingredients" (
    "step_id" UUID NOT NULL,
    "ingredient_id" UUID NOT NULL,

    CONSTRAINT "step_ingredients_pkey" PRIMARY KEY ("step_id","ingredient_id")
);

-- CreateIndex
CREATE INDEX "step_ingredients_ingredient_id_idx" ON "step_ingredients"("ingredient_id");

-- AddForeignKey
ALTER TABLE "step_ingredients" ADD CONSTRAINT "step_ingredients_step_id_fkey" FOREIGN KEY ("step_id") REFERENCES "steps"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "step_ingredients" ADD CONSTRAINT "step_ingredients_ingredient_id_fkey" FOREIGN KEY ("ingredient_id") REFERENCES "ingredients"("id") ON DELETE CASCADE ON UPDATE CASCADE;
