-- Point 16 (SEO): search words for Google titles.
-- categories.search_phrase: what people search for to find this category's products, e.g. "Ceramic Pots for Plants".
--   Used in its collection's title and in its products' titles (a product uses the nearest category up its trail that has one).
-- products.search_title: an optional hand-written title for one product's Google result ("" = made from the name).
ALTER TABLE "ingestdb"."categories" ADD COLUMN "search_phrase" TEXT NOT NULL DEFAULT '';
ALTER TABLE "ingestdb"."products" ADD COLUMN "search_title" TEXT NOT NULL DEFAULT '';

-- ─── semantic.category_content: id, parent and search phrase appended ──
CREATE OR REPLACE VIEW "semantic"."category_content" AS
SELECT c."slug", c."name", c."about", c."faqs", c."id", c."parent_id", c."search_phrase"
FROM "semantic"."category_summary" s
JOIN "ingestdb"."categories" c ON c."id" = s."id";

-- ─── semantic.product_details: search_title appended ──
CREATE OR REPLACE VIEW "semantic"."product_details" AS
SELECT
  p."id",
  p."slug",
  p."status",
  p."type",
  p."tagline",
  p."attributes",
  p."faqs",
  p."description",
  p."options",
  COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', v."id", 'name', v."name", 'options', to_jsonb(v."option_values"), 'imageId', v."image_id",
      'sku', v."sku", 'price', v."price",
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
  ), '[]'::jsonb) AS "highlights",
  p."story",
  p."bulk_pricing",
  p."search_title"
FROM "ingestdb"."products" p;

-- Starter phrases (original wording, matched to common Indian shopping searches), only where none is set yet.
UPDATE "ingestdb"."categories" c SET "search_phrase" = v.phrase
FROM (VALUES
  ('plants', 'Live Plants for Home & Garden'),
  ('indoor-plants', 'Indoor Plants for Home'),
  ('xl-plants', 'Big Indoor Plants (XL)'),
  ('plant-bundles', 'Plant Combos & Bundles'),
  ('low-light-plants', 'Low Light Indoor Plants'),
  ('cacti-succulents', 'Succulent & Cactus Plants'),
  ('hanging-plants', 'Hanging Plants for Balcony & Home'),
  ('fruit-plants', 'Fruit Plants for Home Garden'),
  ('balcony-plants', 'Balcony Plants'),
  ('workspace-plants', 'Office Desk Plants'),
  ('living-room-plants', 'Living Room Plants'),
  ('bedroom-plants', 'Bedroom Plants'),
  ('seeds', 'Seeds for Home Gardening'),
  ('flower-seeds', 'Flower Seeds'),
  ('vegetable-seeds', 'Vegetable Seeds for Home Garden'),
  ('herb-seeds', 'Herb Seeds'),
  ('fruit-seeds', 'Fruit Seeds'),
  ('tree-grass-seeds', 'Tree & Grass Seeds'),
  ('tiger-lily-bulbs', 'Flower Bulbs'),
  ('pots', 'Pots & Planters for Plants'),
  ('plastic-pots', 'Plastic Pots for Plants'),
  ('ceramic-pots', 'Ceramic Pots for Plants'),
  ('metal-planters', 'Metal Planters'),
  ('3d-printed-pots', '3D Printed Planters'),
  ('wooden-planters', 'Wooden Planters'),
  ('hydroponic-planters', 'Hydroponic Growing Kits'),
  ('hanging-planters', 'Hanging Planters & Macrame Hangers'),
  ('seedling-trays', 'Seedling Trays'),
  ('basket-planters', 'Basket Planters'),
  ('plant-stands', 'Plant Stands for Home & Balcony'),
  ('plant-care', 'Plant Care & Gardening Supplies'),
  ('ecotrivia-tools', 'Gardening Tools'),
  ('potting-mix-fertilizers', 'Potting Mix & Organic Fertilizers'),
  ('garden-tools', 'Gardening Tools'),
  ('watering-tools', 'Watering Cans, Sprayers & Sprinklers'),
  ('garden-decor', 'Garden Decor & Accessories'),
  ('pest-control', 'Pest Control for Plants'),
  ('gazebos', 'Garden Gazebos'),
  ('pebbles', 'Decorative Pebbles for Garden & Pots'),
  ('barbeque-grills', 'Barbecue Grills'),
  ('gifting', 'Plant Gifts'),
  ('corporate-gifts', 'Corporate Plant Gifts')
) AS v(slug, phrase)
WHERE c."slug" = v.slug AND c."search_phrase" = '';
