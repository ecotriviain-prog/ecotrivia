-- Product types: each category (or its nearest parent) decides what kind of products it holds,
-- which decides the details the admin fills in (PRODUCT_TYPE_SPECS in shared-utility).
-- Products get a type, a tagline, type-specific details (attributes) and FAQs.

CREATE TYPE "ingestdb"."ProductType" AS ENUM ('PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE');

-- AlterTable
ALTER TABLE "ingestdb"."categories" ADD COLUMN     "product_type" "ingestdb"."ProductType";

-- AlterTable
ALTER TABLE "ingestdb"."products" ADD COLUMN     "attributes" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "faqs" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "tagline" TEXT,
ADD COLUMN     "type" "ingestdb"."ProductType" NOT NULL;


-- ─── Rules ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."products"
  ADD CONSTRAINT "products_tagline_len_chk" CHECK ("tagline" IS NULL OR char_length(btrim("tagline")) BETWEEN 1 AND 120),
  ADD CONSTRAINT "products_attributes_object_chk" CHECK (jsonb_typeof("attributes") = 'object'),
  ADD CONSTRAINT "products_faqs_array_chk" CHECK (jsonb_typeof("faqs") = 'array' AND jsonb_array_length("faqs") <= 10);

-- ─── Types for the starting category tree (by slug; categories added later are set in /admin/categories) ──
UPDATE "ingestdb"."categories" SET "product_type" = 'PLANT'  WHERE "slug" = 'plants';
UPDATE "ingestdb"."categories" SET "product_type" = 'BUNDLE' WHERE "slug" = 'plant-bundles';
UPDATE "ingestdb"."categories" SET "product_type" = 'SEED'   WHERE "slug" = 'seeds';
UPDATE "ingestdb"."categories" SET "product_type" = 'POT'    WHERE "slug" = 'pots';
UPDATE "ingestdb"."categories" SET "product_type" = 'DECOR'  WHERE "slug" IN ('plant-stands', 'garden-decor');
UPDATE "ingestdb"."categories" SET "product_type" = 'TOOL'   WHERE "slug" IN ('ecotrivia-tools', 'garden-tools', 'watering-tools');
UPDATE "ingestdb"."categories" SET "product_type" = 'CARE'   WHERE "slug" IN ('potting-mix-fertilizers', 'pest-control');
-- Plant Care (top level), Gifting and Corporate Gifts stay unset: the admin picks a type per product.

-- ─── semantic.product_details: adds type, tagline, details and FAQs ──────────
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
  p."option_label",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', v."id", 'name', v."name", 'sku', v."sku", 'price', v."price",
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
