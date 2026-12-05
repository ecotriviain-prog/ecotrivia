-- Sections for the Gifting collection and the Garden services page, and three new kinds:
-- questions and answers (FAQ), "how it works" steps (STEPS) and the garden-services call-back form (CALLBACK).

ALTER TABLE "ingestdb"."home_sections" DROP CONSTRAINT "home_sections_page_chk";
ALTER TABLE "ingestdb"."home_sections"
  ADD CONSTRAINT "home_sections_page_chk" CHECK ("page" IN ('HOME', 'PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE', 'CORPORATE', 'GIFTING', 'SERVICES'));

ALTER TABLE "ingestdb"."home_sections" DROP CONSTRAINT "home_sections_kind_chk";
ALTER TABLE "ingestdb"."home_sections"
  ADD CONSTRAINT "home_sections_kind_chk" CHECK ("kind" IN ('PRODUCTS', 'BANNERS', 'CARDS', 'SPLIT', 'COMPARISON', 'STORES', 'LOGOS', 'REVIEWS', 'ARTICLES', 'HELP', 'FAQ', 'STEPS', 'CALLBACK'));
