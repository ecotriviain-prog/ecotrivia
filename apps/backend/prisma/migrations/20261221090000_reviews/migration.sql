-- Product reviews by customers who received the product (one each), with up to 3 photos.
-- Customer uploads remember who uploaded them; semantic.product_ratings sums the published reviews.

-- CreateEnum
CREATE TYPE "ingestdb"."ReviewStatus" AS ENUM ('PUBLISHED', 'HIDDEN');

-- AlterTable
ALTER TABLE "ingestdb"."media_assets" ADD COLUMN     "uploaded_by" UUID;

-- CreateTable
CREATE TABLE "ingestdb"."reviews" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "rating" SMALLINT NOT NULL,
    "title" TEXT,
    "body" TEXT NOT NULL,
    "author_name" TEXT NOT NULL,
    "status" "ingestdb"."ReviewStatus" NOT NULL DEFAULT 'PUBLISHED',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reviews_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."review_photos" (
    "review_id" UUID NOT NULL,
    "media_id" UUID NOT NULL,
    "position" SMALLINT NOT NULL,

    CONSTRAINT "review_photos_pkey" PRIMARY KEY ("review_id","position")
);

-- CreateIndex
CREATE INDEX "reviews_product_id_status_created_at_idx" ON "ingestdb"."reviews"("product_id", "status", "created_at");

-- CreateIndex
CREATE INDEX "reviews_user_id_idx" ON "ingestdb"."reviews"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "reviews_product_id_user_id_key" ON "ingestdb"."reviews"("product_id", "user_id");

-- CreateIndex
CREATE UNIQUE INDEX "review_photos_media_id_key" ON "ingestdb"."review_photos"("media_id");

-- CreateIndex
CREATE INDEX "media_assets_uploaded_by_idx" ON "ingestdb"."media_assets"("uploaded_by");

-- AddForeignKey
ALTER TABLE "ingestdb"."media_assets" ADD CONSTRAINT "media_assets_uploaded_by_fkey" FOREIGN KEY ("uploaded_by") REFERENCES "ingestdb"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."reviews" ADD CONSTRAINT "reviews_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."reviews" ADD CONSTRAINT "reviews_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."review_photos" ADD CONSTRAINT "review_photos_review_id_fkey" FOREIGN KEY ("review_id") REFERENCES "ingestdb"."reviews"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."review_photos" ADD CONSTRAINT "review_photos_media_id_fkey" FOREIGN KEY ("media_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- ─── Checks ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."reviews"
  ADD CONSTRAINT "reviews_rating_chk" CHECK ("rating" BETWEEN 1 AND 5),
  ADD CONSTRAINT "reviews_title_len_chk" CHECK ("title" IS NULL OR char_length(btrim("title")) BETWEEN 1 AND 80),
  ADD CONSTRAINT "reviews_body_len_chk" CHECK (char_length(btrim("body")) BETWEEN 10 AND 2000),
  ADD CONSTRAINT "reviews_author_len_chk" CHECK (char_length(btrim("author_name")) BETWEEN 1 AND 60);
ALTER TABLE "ingestdb"."review_photos"
  ADD CONSTRAINT "review_photos_position_chk" CHECK ("position" BETWEEN 0 AND 2);

-- ─── semantic.product_ratings: star summary of published reviews ─────────────
CREATE VIEW "semantic"."product_ratings" AS
SELECT
  r."product_id",
  count(*)::int AS "review_count",
  round(avg(r."rating")::numeric, 1)::float8 AS "average",
  count(*) FILTER (WHERE r."rating" = 5)::int AS "stars_5",
  count(*) FILTER (WHERE r."rating" = 4)::int AS "stars_4",
  count(*) FILTER (WHERE r."rating" = 3)::int AS "stars_3",
  count(*) FILTER (WHERE r."rating" = 2)::int AS "stars_2",
  count(*) FILTER (WHERE r."rating" = 1)::int AS "stars_1",
  COALESCE(sum((SELECT count(*) FROM "ingestdb"."review_photos" p WHERE p."review_id" = r."id")), 0)::int AS "photo_count"
FROM "ingestdb"."reviews" r
WHERE r."status" = 'PUBLISHED'
GROUP BY r."product_id";
