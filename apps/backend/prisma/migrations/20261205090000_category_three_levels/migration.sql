-- Categories nest up to three levels (category → subcategory → sub-subcategory).
-- The service enforces the depth; the views below follow any depth.

-- nav_menu reads category_summary, so it goes first and comes back last.
DROP VIEW IF EXISTS "semantic"."nav_menu";
DROP VIEW IF EXISTS "semantic"."category_summary";

-- ─── semantic.category_summary: visible categories, counts include every visible level below ──
CREATE VIEW "semantic"."category_summary" AS
WITH RECURSIVE visible AS (
  -- a category shows only while it and all of its ancestors are switched on
  SELECT c."id", c."parent_id" FROM "ingestdb"."categories" c
  WHERE c."parent_id" IS NULL AND c."is_active"
  UNION ALL
  SELECT c."id", c."parent_id" FROM "ingestdb"."categories" c
  JOIN visible v ON c."parent_id" = v."id"
  WHERE c."is_active"
),
members AS (
  -- each visible category paired with itself and every visible descendant
  SELECT v."id" AS "category_id", v."id" AS "member_id" FROM visible v
  UNION ALL
  SELECT m."category_id", v."id" FROM members m
  JOIN visible v ON v."parent_id" = m."member_id"
)
SELECT
  c."id",
  c."slug",
  c."name",
  c."description",
  c."icon",
  c."sort_order",
  c."parent_id",
  parent."slug"                                    AS "parent_slug",
  COUNT(p."id")::int                               AS "product_count",
  COUNT(p."id") FILTER (WHERE p."stock" > 0)::int  AS "in_stock_count",
  MIN(p."price")                                   AS "min_price"
FROM visible v
JOIN "ingestdb"."categories" c ON c."id" = v."id"
LEFT JOIN "ingestdb"."categories" parent ON parent."id" = c."parent_id"
LEFT JOIN members m ON m."category_id" = c."id"
LEFT JOIN "ingestdb"."products" p ON p."category_id" = m."member_id"
GROUP BY c."id", parent."slug";

-- ─── semantic.nav_menu: the header menu as the store shows it ─────────────────
CREATE VIEW "semantic"."nav_menu" AS
WITH RECURSIVE tree AS (
  SELECT m."id", m."parent_id", 1 AS "depth", m."label", m."category_id", m."url",
         m."emoji", m."is_highlighted", m."sort_order"
  FROM "ingestdb"."menu_items" m
  WHERE m."parent_id" IS NULL AND m."is_active"
  UNION ALL
  SELECT m."id", m."parent_id", t."depth" + 1, m."label", m."category_id", m."url",
         m."emoji", m."is_highlighted", m."sort_order"
  FROM "ingestdb"."menu_items" m
  JOIN tree t ON m."parent_id" = t."id"
  WHERE m."is_active" AND t."depth" < 3
)
SELECT
  t."id",
  t."parent_id",
  t."depth",
  t."label",
  CASE WHEN t."category_id" IS NOT NULL THEN '/shop?category=' || c."slug" ELSE t."url" END AS "href",
  t."emoji",
  t."is_highlighted",
  t."sort_order"
FROM tree t
LEFT JOIN "semantic"."category_summary" c ON c."id" = t."category_id"
-- a link to a hidden category (or one under a hidden parent) is hidden too
WHERE t."category_id" IS NULL OR c."id" IS NOT NULL;
