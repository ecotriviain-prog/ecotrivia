-- Collection filters: the catalog view gains each product's type and details (light, care level, …),
-- so the store can filter and count by them. Appended at the end (views can only grow there).
-- Also: newsletter sign-ups can come from checkout ("Email me with news and offers").

ALTER TABLE "ingestdb"."newsletter_subscribers" DROP CONSTRAINT "newsletter_subscribers_source_chk";
ALTER TABLE "ingestdb"."newsletter_subscribers"
  ADD CONSTRAINT "newsletter_subscribers_source_chk" CHECK ("source" IN ('FOOTER', 'HOME', 'CHECKOUT'));

CREATE INDEX "products_attributes_idx" ON "ingestdb"."products" USING GIN ("attributes" jsonb_path_ops);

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
  p."attributes"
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
               jsonb_build_object('alt', i."alt", 'width', m."width", 'height', m."height", 'variants', m."variants") AS "j"
        FROM "ingestdb"."product_images" i
        JOIN "ingestdb"."media_assets" m ON m."id" = i."media_id"
        WHERE i."product_id" = p."id"
        ORDER BY i."position", i."created_at"
        LIMIT 2
      ) x
    ) AS "card_images"
) pics ON TRUE;
