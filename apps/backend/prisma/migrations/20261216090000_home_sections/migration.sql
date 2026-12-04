-- Home sections: the admin builds the home page below the hero from ordered sections (product rows,
-- banners, picture cards, photo+text, comparison table, store finder, logo strip, reviews, articles,
-- help banner). Items hold the banners/cards/rows; images are shared media assets (RESTRICT).
-- Starts with one product row of featured products, which is what the home page showed before.
-- CreateTable
CREATE TABLE "ingestdb"."home_sections" (
    "id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "title" TEXT,
    "subtitle" TEXT,
    "tone" TEXT NOT NULL DEFAULT 'PLAIN',
    "config" JSONB NOT NULL DEFAULT '{}',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "home_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."home_section_items" (
    "id" UUID NOT NULL,
    "section_id" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "image_id" UUID,
    "mobile_image_id" UUID,
    "title" TEXT,
    "text" TEXT,
    "link_url" TEXT,
    "link_label" TEXT,
    "extra" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "home_section_items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "home_sections_is_active_sort_order_idx" ON "ingestdb"."home_sections"("is_active", "sort_order");

-- CreateIndex
CREATE INDEX "home_section_items_section_id_position_idx" ON "ingestdb"."home_section_items"("section_id", "position");

-- CreateIndex
CREATE INDEX "home_section_items_image_id_idx" ON "ingestdb"."home_section_items"("image_id");

-- CreateIndex
CREATE INDEX "home_section_items_mobile_image_id_idx" ON "ingestdb"."home_section_items"("mobile_image_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."home_section_items" ADD CONSTRAINT "home_section_items_section_id_fkey" FOREIGN KEY ("section_id") REFERENCES "ingestdb"."home_sections"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."home_section_items" ADD CONSTRAINT "home_section_items_image_id_fkey" FOREIGN KEY ("image_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."home_section_items" ADD CONSTRAINT "home_section_items_mobile_image_id_fkey" FOREIGN KEY ("mobile_image_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ─── Rules ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."media_assets" DROP CONSTRAINT "media_assets_kind_chk";
ALTER TABLE "ingestdb"."media_assets"
  ADD CONSTRAINT "media_assets_kind_chk" CHECK ("kind" IN ('hero-desktop', 'hero-mobile', 'product', 'promo', 'tile', 'logo'));

ALTER TABLE "ingestdb"."home_sections"
  ADD CONSTRAINT "home_sections_kind_chk" CHECK ("kind" IN ('PRODUCTS', 'BANNERS', 'CARDS', 'SPLIT', 'COMPARISON', 'STORES', 'LOGOS', 'REVIEWS', 'ARTICLES', 'HELP')),
  ADD CONSTRAINT "home_sections_tone_chk" CHECK ("tone" IN ('PLAIN', 'SOFT', 'BRAND', 'ACCENT')),
  ADD CONSTRAINT "home_sections_config_chk" CHECK (jsonb_typeof("config") = 'object'),
  ADD CONSTRAINT "home_sections_title_len_chk" CHECK ("title" IS NULL OR char_length("title") BETWEEN 1 AND 80),
  ADD CONSTRAINT "home_sections_subtitle_len_chk" CHECK ("subtitle" IS NULL OR char_length("subtitle") BETWEEN 1 AND 200);

ALTER TABLE "ingestdb"."home_section_items"
  ADD CONSTRAINT "home_section_items_extra_chk" CHECK (jsonb_typeof("extra") = 'object'),
  ADD CONSTRAINT "home_section_items_link_chk" CHECK ("link_url" IS NULL OR "link_url" ~ '^(/|https://|mailto:|tel:)'),
  ADD CONSTRAINT "home_section_items_title_len_chk" CHECK ("title" IS NULL OR char_length("title") <= 80),
  ADD CONSTRAINT "home_section_items_text_len_chk" CHECK ("text" IS NULL OR char_length("text") <= 400);

-- ─── semantic: what the home page shows ─────────────────────────────────────
CREATE VIEW "semantic"."live_home_sections" AS
SELECT
  s."id",
  s."kind",
  s."title",
  s."subtitle",
  s."tone",
  s."config",
  c."slug" AS "category_slug",
  s."sort_order"
FROM "ingestdb"."home_sections" s
LEFT JOIN "ingestdb"."categories" c
  ON s."kind" = 'PRODUCTS' AND s."config"->>'source' = 'CATEGORY' AND c."id"::text = s."config"->>'categoryId'
WHERE s."is_active"
  -- a category row whose category is gone or hidden is left out
  AND NOT (s."kind" = 'PRODUCTS' AND s."config"->>'source' = 'CATEGORY' AND (c."id" IS NULL OR NOT c."is_active"));

CREATE VIEW "semantic"."live_home_section_items" AS
SELECT
  i."id",
  i."section_id",
  i."position",
  i."title",
  i."text",
  i."link_url",
  i."link_label",
  i."extra",
  -- keys only (never URLs): the API adds MEDIA_PUBLIC_BASE_URL
  (SELECT jsonb_agg(jsonb_build_object('width', v->'width', 'height', v->'height', 'key', v->'key') ORDER BY (v->>'width')::int)
     FROM jsonb_array_elements(im."variants") v) AS "image_variants",
  (SELECT jsonb_agg(jsonb_build_object('width', v->'width', 'height', v->'height', 'key', v->'key') ORDER BY (v->>'width')::int)
     FROM jsonb_array_elements(mi."variants") v) AS "mobile_image_variants"
FROM "ingestdb"."home_section_items" i
JOIN "ingestdb"."home_sections" s ON s."id" = i."section_id" AND s."is_active"
LEFT JOIN "ingestdb"."media_assets" im ON im."id" = i."image_id"
LEFT JOIN "ingestdb"."media_assets" mi ON mi."id" = i."mobile_image_id";

-- ─── Starting point: the featured-products row the home page had before ─────
INSERT INTO "ingestdb"."home_sections" ("id", "kind", "title", "subtitle", "tone", "config", "sort_order")
VALUES (gen_random_uuid(), 'PRODUCTS', 'Our picks', 'Hand-picked favourites from the shop.', 'SOFT',
        '{"source": "FEATURED", "limit": 8}', 0);
