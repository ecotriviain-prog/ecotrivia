-- Coupons: % or ₹ off the items, optional minimum order and last valid day; orders record the code and discount.
-- CreateEnum
CREATE TYPE "ingestdb"."CouponKind" AS ENUM ('PERCENT', 'AMOUNT');

-- AlterTable
ALTER TABLE "ingestdb"."orders" ADD COLUMN     "coupon_code" TEXT,
ADD COLUMN     "coupon_id" UUID,
ADD COLUMN     "discount" DECIMAL(10,2) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "ingestdb"."coupons" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "kind" "ingestdb"."CouponKind" NOT NULL,
    "value" DECIMAL(10,2) NOT NULL,
    "min_order" DECIMAL(10,2),
    "expires_on" DATE,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "coupons_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "coupons_code_key" ON "ingestdb"."coupons"("code");

-- CreateIndex
CREATE INDEX "orders_coupon_id_idx" ON "ingestdb"."orders"("coupon_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."orders" ADD CONSTRAINT "orders_coupon_id_fkey" FOREIGN KEY ("coupon_id") REFERENCES "ingestdb"."coupons"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ─── Checks ──────────────────────────────────────────────────────────────────
ALTER TABLE "ingestdb"."coupons"
  ADD CONSTRAINT "coupons_code_format_chk" CHECK ("code" ~ '^[A-Z0-9][A-Z0-9-]{2,19}$'),
  ADD CONSTRAINT "coupons_value_chk" CHECK (
    ("kind" = 'PERCENT' AND "value" >= 1 AND "value" <= 90 AND "value" = trunc("value"))
    OR ("kind" = 'AMOUNT' AND "value" >= 1 AND "value" <= 100000)
  ),
  ADD CONSTRAINT "coupons_min_order_chk" CHECK ("min_order" IS NULL OR "min_order" > 0),
  ADD CONSTRAINT "coupons_note_len_chk" CHECK ("note" IS NULL OR char_length("note") <= 200);
ALTER TABLE "ingestdb"."orders"
  ADD CONSTRAINT "orders_discount_chk" CHECK ("discount" >= 0 AND "discount" <= "subtotal"),
  ADD CONSTRAINT "orders_total_chk" CHECK ("total" = "subtotal" - "discount" + "shipping");
