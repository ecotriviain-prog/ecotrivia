-- Categories get clean addresses for search engines: /collections/<slug> instead of /shop?category=<slug>.
-- The old addresses still work (the server and the app redirect them); this moves stored links over so
-- nothing on the store points at a redirect.

-- 1. Header menu: links to a category are built here.
CREATE OR REPLACE VIEW "semantic"."nav_menu" AS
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
  CASE WHEN t."category_id" IS NOT NULL THEN '/collections/' || c."slug" ELSE t."url" END AS "href",
  t."emoji",
  t."is_highlighted",
  t."sort_order"
FROM tree t
LEFT JOIN "semantic"."category_summary" c ON c."id" = t."category_id"
-- a link to a hidden category (or one under a hidden parent) is hidden too
WHERE t."category_id" IS NULL OR c."id" IS NOT NULL;

-- 2. Links typed in admin (menu, banners, announcements, page sections): /shop?category=x[&more]
--    → /collections/x[?more]. Other links are left as they are.
UPDATE "ingestdb"."menu_items"
SET "url" = regexp_replace("url", '^/shop\?category=([a-z0-9-]+)(?:&(.*))?$', '/collections/\1?\2')
WHERE "url" ~ '^/shop\?category=[a-z0-9-]+(&|$)';

UPDATE "ingestdb"."hero_slides"
SET "link_url" = regexp_replace("link_url", '^/shop\?category=([a-z0-9-]+)(?:&(.*))?$', '/collections/\1?\2')
WHERE "link_url" ~ '^/shop\?category=[a-z0-9-]+(&|$)';

UPDATE "ingestdb"."announcements"
SET "link_url" = regexp_replace("link_url", '^/shop\?category=([a-z0-9-]+)(?:&(.*))?$', '/collections/\1?\2')
WHERE "link_url" ~ '^/shop\?category=[a-z0-9-]+(&|$)';

UPDATE "ingestdb"."home_section_items"
SET "link_url" = regexp_replace("link_url", '^/shop\?category=([a-z0-9-]+)(?:&(.*))?$', '/collections/\1?\2')
WHERE "link_url" ~ '^/shop\?category=[a-z0-9-]+(&|$)';

-- A link that had no other parameters now ends in a bare "?": drop it.
UPDATE "ingestdb"."menu_items" SET "url" = rtrim("url", '?') WHERE "url" LIKE '/collections/%?';
UPDATE "ingestdb"."hero_slides" SET "link_url" = rtrim("link_url", '?') WHERE "link_url" LIKE '/collections/%?';
UPDATE "ingestdb"."announcements" SET "link_url" = rtrim("link_url", '?') WHERE "link_url" LIKE '/collections/%?';
UPDATE "ingestdb"."home_section_items" SET "link_url" = rtrim("link_url", '?') WHERE "link_url" LIKE '/collections/%?';
