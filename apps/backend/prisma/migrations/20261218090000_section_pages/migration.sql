-- Page sections: a section belongs to the home page (HOME) or to one product type's pages
-- (PLANT, SEED, …), where it shows below the product details. Existing sections stay on HOME.

-- DropIndex
DROP INDEX "ingestdb"."home_sections_is_active_sort_order_idx";

-- AlterTable
ALTER TABLE "ingestdb"."home_sections" ADD COLUMN     "page" TEXT NOT NULL DEFAULT 'HOME';

-- CreateIndex
CREATE INDEX "home_sections_page_is_active_sort_order_idx" ON "ingestdb"."home_sections"("page", "is_active", "sort_order");

ALTER TABLE "ingestdb"."home_sections"
  ADD CONSTRAINT "home_sections_page_chk" CHECK ("page" IN ('HOME', 'PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE'));

-- The store view gains the page (appended, so the view can be replaced in place).
CREATE OR REPLACE VIEW "semantic"."live_home_sections" AS
SELECT
  s."id",
  s."kind",
  s."title",
  s."subtitle",
  s."tone",
  s."config",
  c."slug" AS "category_slug",
  s."sort_order",
  s."page"
FROM "ingestdb"."home_sections" s
LEFT JOIN "ingestdb"."categories" c
  ON s."kind" = 'PRODUCTS' AND s."config"->>'source' = 'CATEGORY' AND c."id"::text = s."config"->>'categoryId'
WHERE s."is_active"
  -- a category row whose category is gone or hidden is left out
  AND NOT (s."kind" = 'PRODUCTS' AND s."config"->>'source' = 'CATEGORY' AND (c."id" IS NULL OR NOT c."is_active"));
