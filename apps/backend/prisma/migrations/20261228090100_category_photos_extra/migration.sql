-- The automatic category photo also looks at products listed in the category through
-- "Also show in" (e.g. Gifting, whose products all belong to other categories).
-- Same view as 20261228090000_category_photos otherwise.

CREATE OR REPLACE VIEW "semantic"."category_summary" AS
WITH RECURSIVE visible AS (
  SELECT c."id", c."parent_id" FROM "ingestdb"."categories" c
  WHERE c."parent_id" IS NULL AND c."is_active"
  UNION ALL
  SELECT c."id", c."parent_id" FROM "ingestdb"."categories" c
  JOIN visible v ON c."parent_id" = v."id"
  WHERE c."is_active"
),
members AS (
  SELECT v."id" AS "category_id", v."id" AS "member_id" FROM visible v
  UNION ALL
  SELECT m."category_id", v."id" FROM members m
  JOIN visible v ON v."parent_id" = m."member_id"
),
summary AS (
  SELECT
    c."id",
    c."slug",
    c."name",
    c."description",
    c."icon",
    c."sort_order",
    c."parent_id",
    parent."slug"                                   AS "parent_slug",
    COUNT(p."id")::int                              AS "product_count",
    COUNT(p."id") FILTER (WHERE p."in_stock")::int  AS "in_stock_count",
    MIN(p."price")                                  AS "min_price",
    c."image_id"
  FROM visible v
  JOIN "ingestdb"."categories" c ON c."id" = v."id"
  LEFT JOIN "ingestdb"."categories" parent ON parent."id" = c."parent_id"
  LEFT JOIN members m ON m."category_id" = c."id"
  LEFT JOIN "semantic"."product_catalog" p ON p."category_id" = m."member_id" AND p."status" = 'ACTIVE'
  GROUP BY c."id", parent."slug"
)
SELECT
  s."id",
  s."slug",
  s."name",
  s."description",
  s."icon",
  s."sort_order",
  s."parent_id",
  s."parent_slug",
  s."product_count",
  s."in_stock_count",
  s."min_price",
  s."image_id",
  COALESCE(own."variants", auto."variants")       AS "image_variants"
FROM summary s
LEFT JOIN "ingestdb"."media_assets" own ON own."id" = s."image_id"
LEFT JOIN LATERAL (
  SELECT ma."variants"
  FROM members m
  JOIN "semantic"."product_catalog" p
    ON p."status" = 'ACTIVE' AND (p."category_id" = m."member_id" OR m."member_id" = ANY(p."extra_category_ids"))
  JOIN "ingestdb"."product_images" pi ON pi."product_id" = p."id"
  JOIN "ingestdb"."media_assets" ma ON ma."id" = pi."media_id"
  WHERE m."category_id" = s."id" AND s."image_id" IS NULL
  ORDER BY p."in_stock" DESC, p."is_featured" DESC, p."created_at" ASC, p."id", pi."position"
  LIMIT 1
) auto ON TRUE;
