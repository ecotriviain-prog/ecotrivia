-- Product options: up to 3 axes (Size × Planter × Colour) with colour swatches,
-- each variant = one value per axis, plus an optional photo per variant.
-- Replaces products.option_label (one axis) and moves its data across.

-- semantic.product_details reads option_label: drop it first, rebuilt below.
DROP VIEW IF EXISTS "semantic"."product_details";

ALTER TABLE "ingestdb"."product_variants" ADD COLUMN     "image_id" UUID,
ADD COLUMN     "option_values" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "ingestdb"."products" ADD COLUMN     "options" JSONB NOT NULL DEFAULT '[]';

-- ─── Move one-axis options across: the label becomes the option, variant names its values ──
UPDATE "ingestdb"."products" p SET "options" = jsonb_build_array(jsonb_build_object(
  'name', COALESCE(NULLIF(btrim(p."option_label"), ''), 'Option'),
  'swatches', false,
  'values', (SELECT jsonb_agg(jsonb_build_object('name', v."name") ORDER BY v."sort_order", v."created_at")
             FROM "ingestdb"."product_variants" v WHERE v."product_id" = p."id")
))
WHERE EXISTS (SELECT 1 FROM "ingestdb"."product_variants" v WHERE v."product_id" = p."id" AND v."name" <> 'Default');
UPDATE "ingestdb"."product_variants" v SET "option_values" = ARRAY[v."name"]
FROM "ingestdb"."products" p WHERE p."id" = v."product_id" AND jsonb_array_length(p."options") > 0;

ALTER TABLE "ingestdb"."products" DROP CONSTRAINT IF EXISTS "products_option_label_len_chk";
ALTER TABLE "ingestdb"."products" DROP COLUMN "option_label";

CREATE INDEX "product_variants_image_id_idx" ON "ingestdb"."product_variants"("image_id");
CREATE UNIQUE INDEX "product_variants_product_id_option_values_key" ON "ingestdb"."product_variants"("product_id", "option_values");
ALTER TABLE "ingestdb"."product_variants" ADD CONSTRAINT "product_variants_image_id_fkey" FOREIGN KEY ("image_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ─── Checks ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."products"
  ADD CONSTRAINT "products_options_array_chk" CHECK (jsonb_typeof("options") = 'array' AND jsonb_array_length("options") <= 3);
-- Names are now made from up to 3 values ("Medium / Ceramic Bowl / Bright White").
ALTER TABLE "ingestdb"."product_variants" DROP CONSTRAINT "product_variants_name_len_chk";
ALTER TABLE "ingestdb"."product_variants"
  ADD CONSTRAINT "product_variants_name_len_chk" CHECK (char_length(btrim("name")) BETWEEN 1 AND 100),
  ADD CONSTRAINT "product_variants_option_values_chk" CHECK (cardinality("option_values") <= 3);

-- ─── semantic.product_details: options instead of option_label; variants carry their values and photo ──
DROP VIEW IF EXISTS "semantic"."product_details";
CREATE VIEW "semantic"."product_details" AS
SELECT
  p."id",
  p."slug",
  p."status",
  p."type",
  p."tagline",
  p."attributes",
  p."faqs",
  p."description",
  p."options",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', v."id", 'name', v."name", 'options', to_jsonb(v."option_values"), 'imageId', v."image_id",
      'sku', v."sku", 'price', v."price",
      'compareAtPrice', v."compare_at_price", 'stock', v."stock"
    ) ORDER BY v."sort_order", v."created_at")
    FROM "ingestdb"."product_variants" v WHERE v."product_id" = p."id"
  ), '[]'::jsonb) AS "variants",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', i."id", 'mediaId', m."id", 'alt', i."alt",
      'width', m."width", 'height', m."height", 'variants', m."variants"
    ) ORDER BY i."position", i."created_at")
    FROM "ingestdb"."product_images" i
    JOIN "ingestdb"."media_assets" m ON m."id" = i."media_id"
    WHERE i."product_id" = p."id"
  ), '[]'::jsonb) AS "images",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object('label', h."label", 'value', h."value") ORDER BY h."position")
    FROM "ingestdb"."product_highlights" h WHERE h."product_id" = p."id"
  ), '[]'::jsonb) AS "highlights"
FROM "ingestdb"."products" p;
