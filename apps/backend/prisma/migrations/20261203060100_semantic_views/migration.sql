-- ═══════════════════════════════════════════════════════════════════════════
--  semantic — read-only views over ingestdb.
--  Hand-written: Prisma does not generate SQL for `view` blocks.
--  Each view here must match its `view` block in schema.prisma (column names + types).
--  To change a view later: add a NEW migration with CREATE OR REPLACE VIEW
--  (or DROP VIEW + CREATE VIEW when removing/reordering columns).
-- ═══════════════════════════════════════════════════════════════════════════

CREATE SCHEMA IF NOT EXISTS "semantic";

-- ─── product_catalog: storefront product row ───────────────────────────────
CREATE OR REPLACE VIEW "semantic"."product_catalog" AS
SELECT
  p."id",
  p."slug",
  p."name",
  p."description",
  p."price",
  p."compare_at_price",
  CASE
    WHEN p."compare_at_price" > p."price"
    THEN ROUND((1 - p."price" / p."compare_at_price") * 100)::int
  END                                   AS "discount_percent",
  p."category_id",
  c."slug"                              AS "category_slug",
  c."name"                              AS "category_name",
  img."url"                             AS "image_url",
  p."stock",
  (p."stock" > 0)                       AS "in_stock",
  p."rating",
  p."review_count",
  p."tags",
  p."is_featured",
  p."created_at",
  p."updated_at"
FROM "ingestdb"."products" p
JOIN "ingestdb"."categories" c ON c."id" = p."category_id"
LEFT JOIN LATERAL (
  SELECT i."url"
  FROM "ingestdb"."product_images" i
  WHERE i."product_id" = p."id"
  ORDER BY i."position", i."created_at"
  LIMIT 1
) img ON TRUE;

-- ─── category_summary: category + live counts ──────────────────────────────
CREATE OR REPLACE VIEW "semantic"."category_summary" AS
SELECT
  c."id",
  c."slug",
  c."name",
  c."description",
  c."icon",
  c."sort_order",
  COUNT(p."id")::int                            AS "product_count",
  COUNT(p."id") FILTER (WHERE p."stock" > 0)::int AS "in_stock_count",
  MIN(p."price")                                AS "min_price"
FROM "ingestdb"."categories" c
LEFT JOIN "ingestdb"."products" p ON p."category_id" = c."id"
GROUP BY c."id";

-- ─── cart_lines: cart item at the product's current price ──────────────────
CREATE OR REPLACE VIEW "semantic"."cart_lines" AS
SELECT
  ci."cart_id",
  ci."product_id",
  pc."slug",
  pc."name",
  pc."price"                               AS "unit_price",
  pc."image_url",
  ci."quantity",
  pc."stock",
  (pc."price" * ci."quantity")::numeric(12,2) AS "line_total",
  ci."added_at"
FROM "ingestdb"."cart_items" ci
JOIN "semantic"."product_catalog" pc ON pc."id" = ci."product_id";

-- ─── order_summary: one row per order ──────────────────────────────────────
CREATE OR REPLACE VIEW "semantic"."order_summary" AS
SELECT
  o."id",
  o."user_id",
  u."name"                                   AS "customer_name",
  o."email",
  o."status",
  o."payment_method",
  COALESCE(li."line_count", 0)::int          AS "line_count",
  COALESCE(li."item_count", 0)::int          AS "item_count",
  o."subtotal",
  o."shipping",
  o."total",
  o."shipping_address" ->> 'city'            AS "ship_city",
  o."shipping_address" ->> 'state'           AS "ship_state",
  o."created_at"
FROM "ingestdb"."orders" o
LEFT JOIN "ingestdb"."users" u ON u."id" = o."user_id"
LEFT JOIN (
  SELECT "order_id", COUNT(*) AS "line_count", SUM("quantity") AS "item_count"
  FROM "ingestdb"."order_items"
  GROUP BY "order_id"
) li ON li."order_id" = o."id";

-- ─── daily_sales: revenue per calendar day in India time ──────────────────
CREATE OR REPLACE VIEW "semantic"."daily_sales" AS
SELECT
  (o."created_at" AT TIME ZONE 'Asia/Kolkata')::date AS "sale_date",
  COUNT(DISTINCT o."id")::int                        AS "order_count",
  COALESCE(SUM(li."units"), 0)::int                  AS "units_sold",
  SUM(o."total")::numeric(12,2)                      AS "revenue"
FROM "ingestdb"."orders" o
LEFT JOIN (
  SELECT "order_id", SUM("quantity") AS "units"
  FROM "ingestdb"."order_items"
  GROUP BY "order_id"
) li ON li."order_id" = o."id"
WHERE o."status" <> 'CANCELLED'
GROUP BY 1;

-- ─── product_sales: lifetime sales per product ─────────────────────────────
CREATE OR REPLACE VIEW "semantic"."product_sales" AS
SELECT
  p."id"                                                        AS "product_id",
  p."slug",
  p."name",
  p."category_id",
  COUNT(DISTINCT s."order_id")::int                             AS "order_count",
  COALESCE(SUM(s."quantity"), 0)::int                           AS "units_sold",
  COALESCE(SUM(s."unit_price" * s."quantity"), 0)::numeric(12,2) AS "revenue",
  p."stock"
FROM "ingestdb"."products" p
LEFT JOIN (
  SELECT oi."order_id", oi."product_id", oi."quantity", oi."unit_price"
  FROM "ingestdb"."order_items" oi
  JOIN "ingestdb"."orders" o ON o."id" = oi."order_id"
  WHERE o."status" <> 'CANCELLED'
) s ON s."product_id" = p."id"
GROUP BY p."id";
