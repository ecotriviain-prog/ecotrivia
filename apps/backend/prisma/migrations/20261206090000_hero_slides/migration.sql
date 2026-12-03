-- CreateTable
CREATE TABLE "ingestdb"."media_assets" (
    "id" UUID NOT NULL,
    "kind" TEXT NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "variants" JSONB NOT NULL,
    "original_name" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."hero_slides" (
    "id" UUID NOT NULL,
    "alt_text" TEXT NOT NULL,
    "link_url" TEXT,
    "desktop_image_id" UUID NOT NULL,
    "mobile_image_id" UUID NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "starts_at" TIMESTAMPTZ(3),
    "ends_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "hero_slides_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "hero_slides_is_active_sort_order_idx" ON "ingestdb"."hero_slides"("is_active", "sort_order");

-- AddForeignKey
ALTER TABLE "ingestdb"."hero_slides" ADD CONSTRAINT "hero_slides_desktop_image_id_fkey" FOREIGN KEY ("desktop_image_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."hero_slides" ADD CONSTRAINT "hero_slides_mobile_image_id_fkey" FOREIGN KEY ("mobile_image_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ─── Rules ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."media_assets"
  ADD CONSTRAINT "media_assets_kind_chk" CHECK ("kind" IN ('hero-desktop', 'hero-mobile')),
  ADD CONSTRAINT "media_assets_size_chk" CHECK ("width" > 0 AND "height" > 0),
  ADD CONSTRAINT "media_assets_variants_chk" CHECK (jsonb_typeof("variants") = 'array' AND jsonb_array_length("variants") > 0);

ALTER TABLE "ingestdb"."hero_slides"
  ADD CONSTRAINT "hero_slides_alt_len_chk" CHECK (char_length(btrim("alt_text")) BETWEEN 3 AND 160),
  ADD CONSTRAINT "hero_slides_link_chk" CHECK ("link_url" IS NULL OR "link_url" ~ '^(/|https://)'),
  ADD CONSTRAINT "hero_slides_window_chk" CHECK ("starts_at" IS NULL OR "ends_at" IS NULL OR "ends_at" > "starts_at");

-- ─── semantic.live_hero_slides: what the home page carousel shows right now ──
CREATE VIEW "semantic"."live_hero_slides" AS
SELECT
  s."id",
  s."alt_text",
  s."link_url",
  -- keys only (never URLs): the API adds MEDIA_PUBLIC_BASE_URL
  (SELECT jsonb_agg(jsonb_build_object('width', v->'width', 'height', v->'height', 'key', v->'key') ORDER BY (v->>'width')::int)
     FROM jsonb_array_elements(d."variants") v) AS "desktop_variants",
  (SELECT jsonb_agg(jsonb_build_object('width', v->'width', 'height', v->'height', 'key', v->'key') ORDER BY (v->>'width')::int)
     FROM jsonb_array_elements(m."variants") v) AS "mobile_variants",
  s."sort_order"
FROM "ingestdb"."hero_slides" s
JOIN "ingestdb"."media_assets" d ON d."id" = s."desktop_image_id"
JOIN "ingestdb"."media_assets" m ON m."id" = s."mobile_image_id"
WHERE s."is_active"
  AND (s."starts_at" IS NULL OR s."starts_at" <= now())
  AND (s."ends_at" IS NULL OR s."ends_at" > now());
