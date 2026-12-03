-- AlterTable
ALTER TABLE "ingestdb"."categories" ADD COLUMN     "is_active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "parent_id" UUID;

-- CreateTable
CREATE TABLE "ingestdb"."menu_items" (
    "id" UUID NOT NULL,
    "parent_id" UUID,
    "label" TEXT NOT NULL,
    "category_id" UUID,
    "url" TEXT,
    "emoji" TEXT,
    "is_highlighted" BOOLEAN NOT NULL DEFAULT false,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "menu_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "menu_items_parent_id_sort_order_idx" ON "ingestdb"."menu_items"("parent_id", "sort_order");

-- CreateIndex
CREATE INDEX "categories_parent_id_idx" ON "ingestdb"."categories"("parent_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."categories" ADD CONSTRAINT "categories_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "ingestdb"."categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."menu_items" ADD CONSTRAINT "menu_items_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "ingestdb"."menu_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."menu_items" ADD CONSTRAINT "menu_items_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "ingestdb"."categories"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ─── Rules ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."categories"
  ADD CONSTRAINT "categories_not_own_parent_chk" CHECK ("parent_id" IS NULL OR "parent_id" <> "id");

ALTER TABLE "ingestdb"."menu_items"
  ADD CONSTRAINT "menu_items_label_len_chk" CHECK (char_length(btrim("label")) BETWEEN 1 AND 40),
  ADD CONSTRAINT "menu_items_one_target_chk" CHECK ("category_id" IS NULL OR "url" IS NULL),
  ADD CONSTRAINT "menu_items_url_chk" CHECK ("url" IS NULL OR "url" ~ '^(/|https://)'),
  ADD CONSTRAINT "menu_items_not_own_parent_chk" CHECK ("parent_id" IS NULL OR "parent_id" <> "id");

-- ─── semantic.category_summary: active categories, counts include subcategories ──
DROP VIEW IF EXISTS "semantic"."category_summary";
CREATE VIEW "semantic"."category_summary" AS
WITH members AS (
  -- every category counts its own products …
  SELECT c."id" AS "category_id", c."id" AS "member_id" FROM "ingestdb"."categories" c
  UNION ALL
  -- … and a parent also counts its active subcategories' products
  SELECT c."parent_id", c."id" FROM "ingestdb"."categories" c
  WHERE c."parent_id" IS NOT NULL AND c."is_active"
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
FROM "ingestdb"."categories" c
LEFT JOIN "ingestdb"."categories" parent ON parent."id" = c."parent_id"
LEFT JOIN members m ON m."category_id" = c."id"
LEFT JOIN "ingestdb"."products" p ON p."category_id" = m."member_id"
WHERE c."is_active" AND (parent."id" IS NULL OR parent."is_active")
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
LEFT JOIN "ingestdb"."categories" c ON c."id" = t."category_id"
-- a link to a hidden category is hidden too
WHERE t."category_id" IS NULL OR c."is_active";
