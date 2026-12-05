-- 1) "Also show in": a product can be listed in more categories than its own (e.g. a peace lily in
--    Indoor Plants and in Gifting). Its own category still decides its type, breadcrumbs and page
--    sections; the extra ones only add it to those collections. semantic.product_catalog gains
--    extra_category_ids (last column, so CREATE OR REPLACE keeps the others).
-- 2) Garden Services call-back requests share corporate_enquiries (source SERVICE, no product) and
--    record the city, the service and an optional message.

CREATE TABLE "ingestdb"."product_extra_categories" (
  "product_id"  UUID NOT NULL REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE,
  "category_id" UUID NOT NULL REFERENCES "ingestdb"."categories"("id") ON DELETE CASCADE,
  "created_at"  TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "product_extra_categories_pkey" PRIMARY KEY ("product_id", "category_id")
);
CREATE INDEX "product_extra_categories_category_id_idx" ON "ingestdb"."product_extra_categories"("category_id");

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
  p."tagline",
  COALESCE(extra."ids", '{}'::uuid[])             AS "extra_category_ids"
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
) pics ON TRUE
LEFT JOIN LATERAL (
  SELECT array_agg(e."category_id" ORDER BY e."category_id") AS "ids"
  FROM "ingestdb"."product_extra_categories" e
  WHERE e."product_id" = p."id"
) extra ON TRUE;

ALTER TABLE "ingestdb"."corporate_enquiries" ADD COLUMN "city" TEXT;
ALTER TABLE "ingestdb"."corporate_enquiries" ADD COLUMN "service" TEXT;
ALTER TABLE "ingestdb"."corporate_enquiries" ADD COLUMN "message" TEXT;
ALTER TABLE "ingestdb"."corporate_enquiries" DROP CONSTRAINT "corporate_enquiries_source_chk";
ALTER TABLE "ingestdb"."corporate_enquiries"
  ADD CONSTRAINT "corporate_enquiries_source_chk" CHECK ("source" IN ('QUOTE', 'CALLBACK', 'SERVICE')),
  -- A service request names its city and service and has no product; product requests have no city/service.
  ADD CONSTRAINT "corporate_enquiries_service_chk" CHECK (
    ("source" = 'SERVICE') = ("city" IS NOT NULL AND "service" IS NOT NULL)
  ),
  ADD CONSTRAINT "corporate_enquiries_service_lengths_chk" CHECK (
    char_length("city") <= 40 AND char_length("service") <= 60 AND char_length("message") <= 500
  );
