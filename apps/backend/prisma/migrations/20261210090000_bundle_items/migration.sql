-- Bundles: "What's included" links real products (optionally one variant) with a quantity.
-- Replaces the free-text includes / itemCount bundle details.

-- CreateTable
CREATE TABLE "ingestdb"."bundle_items" (
    "id" UUID NOT NULL,
    "bundle_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "variant_id" UUID,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "bundle_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "bundle_items_bundle_id_position_idx" ON "ingestdb"."bundle_items"("bundle_id", "position");

-- CreateIndex
CREATE INDEX "bundle_items_product_id_idx" ON "ingestdb"."bundle_items"("product_id");

-- CreateIndex
CREATE INDEX "bundle_items_variant_id_idx" ON "ingestdb"."bundle_items"("variant_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."bundle_items" ADD CONSTRAINT "bundle_items_bundle_id_fkey" FOREIGN KEY ("bundle_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."bundle_items" ADD CONSTRAINT "bundle_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."bundle_items" ADD CONSTRAINT "bundle_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "ingestdb"."product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ─── Checks ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."bundle_items"
  ADD CONSTRAINT "bundle_items_quantity_chk" CHECK ("quantity" BETWEEN 1 AND 20),
  ADD CONSTRAINT "bundle_items_not_self_chk" CHECK ("bundle_id" <> "product_id");

-- The old typed-in details are now derived from the items.
UPDATE "ingestdb"."products" SET "attributes" = "attributes" - 'includes' - 'itemCount' WHERE "type" = 'BUNDLE';
