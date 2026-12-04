-- Page sections can also belong to CORPORATE: every product sold by quote request (bulk pricing)
-- shows those sections instead of its type's.

ALTER TABLE "ingestdb"."home_sections" DROP CONSTRAINT "home_sections_page_chk";
ALTER TABLE "ingestdb"."home_sections"
  ADD CONSTRAINT "home_sections_page_chk" CHECK ("page" IN ('HOME', 'PLANT', 'SEED', 'POT', 'CARE', 'TOOL', 'DECOR', 'BUNDLE', 'CORPORATE'));
