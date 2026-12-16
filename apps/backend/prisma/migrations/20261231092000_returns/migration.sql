-- Returns after delivery. Plants are never sent back: one that arrives damaged or dead is reported with
-- photos and replaced or refunded. Other items come back within the returns window. Every request is
-- approved or rejected by the team; a change-of-mind return pays the return fee from store_settings.

ALTER TABLE "ingestdb"."store_settings" ADD COLUMN "return_fee" DECIMAL(10,2) NOT NULL DEFAULT 0;
ALTER TABLE "ingestdb"."store_settings"
  ADD CONSTRAINT "store_settings_return_fee_chk" CHECK ("return_fee" >= 0 AND "return_fee" <= 1000);

-- Customers' photos of what arrived.
ALTER TABLE "ingestdb"."media_assets" DROP CONSTRAINT "media_assets_kind_chk";
ALTER TABLE "ingestdb"."media_assets"
  ADD CONSTRAINT "media_assets_kind_chk" CHECK ("kind" IN ('hero-desktop', 'hero-mobile', 'product', 'promo', 'tile', 'logo', 'review', 'return'));

CREATE TYPE "ingestdb"."ReturnStatus" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED', 'REPLACED', 'WITHDRAWN');
CREATE TYPE "ingestdb"."ReturnReason" AS ENUM ('DAMAGED', 'DEAD_PLANT', 'WRONG_ITEM', 'NOT_AS_DESCRIBED', 'CHANGED_MIND');
CREATE TYPE "ingestdb"."ReturnResolution" AS ENUM ('REFUND', 'REPLACEMENT');

CREATE TABLE "ingestdb"."return_requests" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "user_id" UUID,
    "status" "ingestdb"."ReturnStatus" NOT NULL DEFAULT 'REQUESTED',
    "reason" "ingestdb"."ReturnReason" NOT NULL,
    "resolution" "ingestdb"."ReturnResolution" NOT NULL,
    "details" TEXT,
    "items_total" DECIMAL(10,2) NOT NULL,
    "fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "refund_amount" DECIMAL(10,2) NOT NULL,
    "team_note" TEXT,
    "decided_at" TIMESTAMPTZ(3),
    "decided_by" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "return_requests_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "return_requests_money_chk" CHECK ("items_total" >= 0 AND "fee" >= 0 AND "refund_amount" >= 0)
);
CREATE INDEX "return_requests_order_id_idx" ON "ingestdb"."return_requests"("order_id");
CREATE INDEX "return_requests_status_idx" ON "ingestdb"."return_requests"("status");
ALTER TABLE "ingestdb"."return_requests" ADD CONSTRAINT "return_requests_order_id_fkey"
    FOREIGN KEY ("order_id") REFERENCES "ingestdb"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."return_requests" ADD CONSTRAINT "return_requests_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Which order lines, how many, and what they cost then (and whether each was a plant).
CREATE TABLE "ingestdb"."return_items" (
    "return_id" TEXT NOT NULL,
    "line_no" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "is_plant" BOOLEAN NOT NULL,

    CONSTRAINT "return_items_pkey" PRIMARY KEY ("return_id", "line_no"),
    CONSTRAINT "return_items_quantity_chk" CHECK ("quantity" > 0)
);
ALTER TABLE "ingestdb"."return_items" ADD CONSTRAINT "return_items_return_id_fkey"
    FOREIGN KEY ("return_id") REFERENCES "ingestdb"."return_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ingestdb"."return_photos" (
    "return_id" TEXT NOT NULL,
    "media_id" UUID NOT NULL,
    "position" SMALLINT NOT NULL,

    CONSTRAINT "return_photos_pkey" PRIMARY KEY ("return_id", "position")
);
CREATE UNIQUE INDEX "return_photos_media_id_key" ON "ingestdb"."return_photos"("media_id");
ALTER TABLE "ingestdb"."return_photos" ADD CONSTRAINT "return_photos_return_id_fkey"
    FOREIGN KEY ("return_id") REFERENCES "ingestdb"."return_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."return_photos" ADD CONSTRAINT "return_photos_media_id_fkey"
    FOREIGN KEY ("media_id") REFERENCES "ingestdb"."media_assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
