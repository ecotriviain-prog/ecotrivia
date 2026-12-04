-- "Frequently bought together": up to 3 companion products per product, each as an exact option.
-- Removing either product removes the pairing; a removed option leaves variant_id null (then hidden
-- on the store when the companion has several options).

-- CreateTable
CREATE TABLE "ingestdb"."product_companions" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "companion_id" UUID NOT NULL,
    "variant_id" UUID,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_companions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "product_companions_companion_id_idx" ON "ingestdb"."product_companions"("companion_id");

-- CreateIndex
CREATE INDEX "product_companions_variant_id_idx" ON "ingestdb"."product_companions"("variant_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_companions_product_id_companion_id_key" ON "ingestdb"."product_companions"("product_id", "companion_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."product_companions" ADD CONSTRAINT "product_companions_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."product_companions" ADD CONSTRAINT "product_companions_companion_id_fkey" FOREIGN KEY ("companion_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."product_companions" ADD CONSTRAINT "product_companions_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "ingestdb"."product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;


ALTER TABLE "ingestdb"."product_companions"
  ADD CONSTRAINT "product_companions_not_self_chk" CHECK ("product_id" <> "companion_id"),
  ADD CONSTRAINT "product_companions_position_chk" CHECK ("position" BETWEEN 0 AND 2);
