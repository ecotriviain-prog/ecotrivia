-- Product "More about" article: headed blocks of text shown full-width below the product page.

ALTER TABLE "ingestdb"."products" ADD COLUMN     "story" JSONB NOT NULL DEFAULT '[]';

ALTER TABLE "ingestdb"."products"
  ADD CONSTRAINT "products_story_array_chk" CHECK (jsonb_typeof("story") = 'array' AND jsonb_array_length("story") <= 8);

-- ─── semantic.product_details: story appended (views can only grow at the end) ──
CREATE OR REPLACE VIEW "semantic"."product_details" AS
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
  ), '[]'::jsonb) AS "highlights",
  p."story"
FROM "ingestdb"."products" p;
