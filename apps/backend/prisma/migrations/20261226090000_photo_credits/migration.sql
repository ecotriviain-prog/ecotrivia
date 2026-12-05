-- Photo credits: freely licensed photos (e.g. Wikimedia Commons) must show their author, licence and
-- source. media_assets.credit holds that ({author, license, licenseUrl?, sourceUrl}); the store's
-- photo lists carry it so the product page can show it under the photo. Both views keep their columns;
-- only the photo objects inside gain a "credit" key.

ALTER TABLE "ingestdb"."media_assets" ADD COLUMN "credit" JSONB;
ALTER TABLE "ingestdb"."media_assets" ADD CONSTRAINT "media_assets_credit_chk" CHECK (
  "credit" IS NULL OR (
    jsonb_typeof("credit") = 'object'
    AND jsonb_typeof("credit"->'author') = 'string'
    AND jsonb_typeof("credit"->'license') = 'string'
    AND jsonb_typeof("credit"->'sourceUrl') = 'string'
  )
);

CREATE OR REPLACE VIEW "semantic"."product_catalog" AS
SELECT
  p."id",
  p."slug",
  p."name",
  p."status",
  p."badge",
  p."category_id",
  c."slug"                                         AS "category_slug",
  c."name"                                         AS "category_name",
  cheapest."price",
  cheapest."compare_at_price",
  agg."max_price",
  COALESCE(agg."discount_percent", 0)::int         AS "discount_percent",
  COALESCE(agg."variant_count", 0)::int            AS "variant_count",
  dflt."id"                                        AS "default_variant_id",
  COALESCE(agg."stock", 0)::int                    AS "stock",
  COALESCE(agg."stock", 0) > 0                     AS "in_stock",
  COALESCE(agg."low_stock_count", 0)::int          AS "low_stock_count",
  COALESCE(pics."image_count", 0)::int             AS "image_count",
  COALESCE(pics."card_images", '[]'::jsonb)        AS "card_images",
  p."tags",
  p."is_featured",
  p."created_at",
  p."updated_at",
  p."bulk_pricing" IS NOT NULL                     AS "bulk_only",
  p."type",
  p."attributes",
  p."tagline"
FROM "ingestdb"."products" p
JOIN "ingestdb"."categories" c ON c."id" = p."category_id"
LEFT JOIN LATERAL (
  SELECT
    COUNT(*)                                         AS "variant_count",
    SUM(v."stock")                                   AS "stock",
    MAX(v."price")                                   AS "max_price",
    COUNT(*) FILTER (WHERE v."stock" BETWEEN 1 AND 5) AS "low_stock_count",
    -- rounded down, so "x% off" never overstates the saving
    MAX(FLOOR((v."compare_at_price" - v."price") * 100 / v."compare_at_price"))
      FILTER (WHERE v."compare_at_price" > v."price") AS "discount_percent"
  FROM "ingestdb"."product_variants" v
  WHERE v."product_id" = p."id"
) agg ON TRUE
LEFT JOIN LATERAL (
  SELECT v."price", v."compare_at_price"
  FROM "ingestdb"."product_variants" v
  WHERE v."product_id" = p."id"
  ORDER BY v."price", v."sort_order", v."created_at"
  LIMIT 1
) cheapest ON TRUE
LEFT JOIN LATERAL (
  SELECT v."id"
  FROM "ingestdb"."product_variants" v
  WHERE v."product_id" = p."id"
  ORDER BY (v."stock" > 0) DESC, v."price", v."sort_order", v."created_at"
  LIMIT 1
) dflt ON TRUE
LEFT JOIN LATERAL (
  SELECT
    (SELECT COUNT(*) FROM "ingestdb"."product_images" i WHERE i."product_id" = p."id") AS "image_count",
    (
      SELECT jsonb_agg(x."j" ORDER BY x."position")
      FROM (
        SELECT i."position",
               jsonb_build_object('alt', i."alt", 'width', m."width", 'height', m."height", 'variants', m."variants", 'credit', m."credit") AS "j"
        FROM "ingestdb"."product_images" i
        JOIN "ingestdb"."media_assets" m ON m."id" = i."media_id"
        WHERE i."product_id" = p."id"
        ORDER BY i."position", i."created_at"
        LIMIT 2
      ) x
    ) AS "card_images"
) pics ON TRUE;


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
      'width', m."width", 'height', m."height", 'variants', m."variants", 'credit', m."credit"
    ) ORDER BY i."position", i."created_at")
    FROM "ingestdb"."product_images" i
    JOIN "ingestdb"."media_assets" m ON m."id" = i."media_id"
    WHERE i."product_id" = p."id"
  ), '[]'::jsonb) AS "images",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object('label', h."label", 'value', h."value") ORDER BY h."position")
    FROM "ingestdb"."product_highlights" h WHERE h."product_id" = p."id"
  ), '[]'::jsonb) AS "highlights",
  p."story",
  p."bulk_pricing"
FROM "ingestdb"."products" p;
