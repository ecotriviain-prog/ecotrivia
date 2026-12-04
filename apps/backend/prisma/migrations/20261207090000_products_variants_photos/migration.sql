-- Products: variants (price, stock, SKU per option), square photos through media_assets (B2),
-- highlights, status (DRAFT / ACTIVE / ARCHIVED) and badge. Carts and orders point at variants.
-- The 16 made-up sample products (and their made-up ratings) are removed; no orders or carts used them.

-- Views that read the columns changing below go first; they come back at the end.
DROP VIEW IF EXISTS "semantic"."nav_menu";
DROP VIEW IF EXISTS "semantic"."category_summary";
DROP VIEW IF EXISTS "semantic"."cart_lines";
DROP VIEW IF EXISTS "semantic"."product_sales";
DROP VIEW IF EXISTS "semantic"."product_catalog";

-- Sample data out. Cart lines must go too: their key changes from product to variant.
DELETE FROM "ingestdb"."cart_items";
DELETE FROM "ingestdb"."product_images";
DELETE FROM "ingestdb"."products" p
WHERE NOT EXISTS (SELECT 1 FROM "ingestdb"."order_items" oi WHERE oi."product_id" = p."id");
CREATE TYPE "ingestdb"."ProductStatus" AS ENUM ('DRAFT', 'ACTIVE', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "ingestdb"."ProductBadge" AS ENUM ('BESTSELLER', 'NEW');

-- DropForeignKey
ALTER TABLE "ingestdb"."cart_items" DROP CONSTRAINT "cart_items_product_id_fkey";

-- DropIndex
DROP INDEX "ingestdb"."cart_items_product_id_idx";

-- DropIndex
DROP INDEX "ingestdb"."products_is_featured_idx";

-- AlterTable
ALTER TABLE "ingestdb"."cart_items" DROP CONSTRAINT "cart_items_pkey",
DROP COLUMN "product_id",
ADD COLUMN     "variant_id" UUID NOT NULL,
ADD CONSTRAINT "cart_items_pkey" PRIMARY KEY ("cart_id", "variant_id");

-- AlterTable
ALTER TABLE "ingestdb"."order_items" DROP COLUMN "image_url",
ADD COLUMN     "image_key" TEXT,
ADD COLUMN     "sku" TEXT,
ADD COLUMN     "variant_id" UUID,
ADD COLUMN     "variant_name" TEXT;

-- AlterTable
ALTER TABLE "ingestdb"."product_images" DROP COLUMN "url",
ADD COLUMN     "media_id" UUID NOT NULL,
ALTER COLUMN "alt" SET NOT NULL;

-- AlterTable
ALTER TABLE "ingestdb"."products" DROP COLUMN "compare_at_price",
DROP COLUMN "price",
DROP COLUMN "rating",
DROP COLUMN "review_count",
DROP COLUMN "stock",
ADD COLUMN     "badge" "ingestdb"."ProductBadge",
ADD COLUMN     "option_label" TEXT,
ADD COLUMN     "status" "ingestdb"."ProductStatus" NOT NULL DEFAULT 'DRAFT',
ALTER COLUMN "description" SET DEFAULT '';

-- CreateTable
CREATE TABLE "ingestdb"."product_variants" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "sku" TEXT,
    "price" DECIMAL(10,2) NOT NULL,
    "compare_at_price" DECIMAL(10,2),
    "stock" INTEGER NOT NULL DEFAULT 0,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."product_highlights" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "product_highlights_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_sku_key" ON "ingestdb"."product_variants"("sku");

-- CreateIndex
CREATE INDEX "product_variants_product_id_sort_order_idx" ON "ingestdb"."product_variants"("product_id", "sort_order");

-- CreateIndex
CREATE INDEX "product_highlights_product_id_position_idx" ON "ingestdb"."product_highlights"("product_id", "position");

-- CreateIndex
CREATE INDEX "cart_items_variant_id_idx" ON "ingestdb"."cart_items"("variant_id");

-- CreateIndex
CREATE INDEX "order_items_variant_id_idx" ON "ingestdb"."order_items"("variant_id");

-- CreateIndex
CREATE INDEX "product_images_media_id_idx" ON "ingestdb"."product_images"("media_id");

-- CreateIndex
CREATE UNIQUE INDEX "product_images_product_id_media_id_key" ON "ingestdb"."product_images"("product_id", "media_id");

-- CreateIndex
CREATE INDEX "products_status_is_featured_idx" ON "ingestdb"."products"("status", "is_featured");

-- AddForeignKey
ALTER TABLE "ingestdb"."product_variants" ADD CONSTRAINT "product_variants_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."product_images" ADD CONSTRAINT "product_images_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."product_highlights" ADD CONSTRAINT "product_highlights_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."cart_items" ADD CONSTRAINT "cart_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "ingestdb"."product_variants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."order_items" ADD CONSTRAINT "order_items_variant_id_fkey" FOREIGN KEY ("variant_id") REFERENCES "ingestdb"."product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ─── Rules ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."media_assets" DROP CONSTRAINT "media_assets_kind_chk";
ALTER TABLE "ingestdb"."media_assets"
  ADD CONSTRAINT "media_assets_kind_chk" CHECK ("kind" IN ('hero-desktop', 'hero-mobile', 'product'));

ALTER TABLE "ingestdb"."products"
  ADD CONSTRAINT "products_name_len_chk" CHECK (char_length(btrim("name")) BETWEEN 2 AND 120),
  ADD CONSTRAINT "products_slug_format_chk" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  ADD CONSTRAINT "products_option_label_len_chk" CHECK ("option_label" IS NULL OR char_length(btrim("option_label")) BETWEEN 1 AND 40);

ALTER TABLE "ingestdb"."product_variants"
  ADD CONSTRAINT "product_variants_name_len_chk" CHECK (char_length(btrim("name")) BETWEEN 1 AND 60),
  ADD CONSTRAINT "product_variants_price_pos_chk" CHECK ("price" > 0),
  ADD CONSTRAINT "product_variants_compare_at_chk" CHECK ("compare_at_price" IS NULL OR "compare_at_price" > "price"),
  ADD CONSTRAINT "product_variants_stock_nonneg_chk" CHECK ("stock" >= 0),
  ADD CONSTRAINT "product_variants_sku_format_chk" CHECK ("sku" IS NULL OR "sku" ~ '^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$');

ALTER TABLE "ingestdb"."product_images"
  ADD CONSTRAINT "product_images_alt_len_chk" CHECK (char_length(btrim("alt")) BETWEEN 3 AND 160),
  ADD CONSTRAINT "product_images_position_chk" CHECK ("position" >= 0);

ALTER TABLE "ingestdb"."product_highlights"
  ADD CONSTRAINT "product_highlights_label_len_chk" CHECK (char_length(btrim("label")) BETWEEN 1 AND 40),
  ADD CONSTRAINT "product_highlights_value_len_chk" CHECK (char_length(btrim("value")) BETWEEN 1 AND 200);

-- ─── semantic.product_catalog: one row per product, every status ────────────
CREATE VIEW "semantic"."product_catalog" AS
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
  p."updated_at"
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

-- ─── semantic.product_details: the product page's variants, photos and highlights ──
CREATE VIEW "semantic"."product_details" AS
SELECT
  p."id",
  p."slug",
  p."status",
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

-- ─── semantic.cart_lines: cart line at the variant's current price ──────────
-- Lines whose product is no longer on the store (draft / archived) are left out.
CREATE VIEW "semantic"."cart_lines" AS
SELECT
  ci."cart_id",
  ci."variant_id",
  p."id"                                      AS "product_id",
  p."slug",
  p."name",
  v."name"                                    AS "variant_name",
  (SELECT COUNT(*) FROM "ingestdb"."product_variants" x WHERE x."product_id" = p."id")::int AS "variant_count",
  v."sku",
  v."price"                                   AS "unit_price",
  v."compare_at_price",
  (
    SELECT m."variants"
    FROM "ingestdb"."product_images" i
    JOIN "ingestdb"."media_assets" m ON m."id" = i."media_id"
    WHERE i."product_id" = p."id"
    ORDER BY i."position", i."created_at"
    LIMIT 1
  )                                           AS "image_variants",
  ci."quantity",
  v."stock",
  (v."price" * ci."quantity")::numeric(12,2)  AS "line_total",
  ci."added_at"
FROM "ingestdb"."cart_items" ci
JOIN "ingestdb"."product_variants" v ON v."id" = ci."variant_id"
JOIN "ingestdb"."products" p ON p."id" = v."product_id"
WHERE p."status" = 'ACTIVE';

-- ─── semantic.product_sales: lifetime sales per product ─────────────────────
CREATE VIEW "semantic"."product_sales" AS
SELECT
  p."id"                                                        AS "product_id",
  p."slug",
  p."name",
  p."category_id",
  COUNT(DISTINCT s."order_id")::int                             AS "order_count",
  COALESCE(SUM(s."quantity"), 0)::int                           AS "units_sold",
  COALESCE(SUM(s."unit_price" * s."quantity"), 0)::numeric(12,2) AS "revenue",
  COALESCE((SELECT SUM(v."stock") FROM "ingestdb"."product_variants" v WHERE v."product_id" = p."id"), 0)::int AS "stock"
FROM "ingestdb"."products" p
LEFT JOIN (
  SELECT oi."order_id", oi."product_id", oi."quantity", oi."unit_price"
  FROM "ingestdb"."order_items" oi
  JOIN "ingestdb"."orders" o ON o."id" = oi."order_id"
  WHERE o."status" <> 'CANCELLED'
) s ON s."product_id" = p."id"
GROUP BY p."id";

-- ─── semantic.category_summary: counts only products that are on the store ──
CREATE VIEW "semantic"."category_summary" AS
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
)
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
  MIN(p."price")                                  AS "min_price"
FROM visible v
JOIN "ingestdb"."categories" c ON c."id" = v."id"
LEFT JOIN "ingestdb"."categories" parent ON parent."id" = c."parent_id"
LEFT JOIN members m ON m."category_id" = c."id"
LEFT JOIN "semantic"."product_catalog" p ON p."category_id" = m."member_id" AND p."status" = 'ACTIVE'
GROUP BY c."id", parent."slug";

-- ─── semantic.nav_menu: unchanged, recreated because it reads category_summary ──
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
