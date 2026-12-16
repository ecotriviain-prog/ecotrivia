-- Refunds (Razorpay): the full amount of a paid online payment, sent back when its order is cancelled.
-- One refund per payment, so a retry can never refund twice.
CREATE TYPE "ingestdb"."RefundStatus" AS ENUM ('PENDING', 'PROCESSED', 'FAILED');

CREATE TABLE "ingestdb"."refunds" (
    "id" UUID NOT NULL,
    "order_id" TEXT NOT NULL,
    "payment_id" UUID NOT NULL,
    "provider_refund_id" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "status" "ingestdb"."RefundStatus" NOT NULL DEFAULT 'PENDING',
    "error" TEXT,
    "processed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "refunds_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "refunds_payment_id_key" ON "ingestdb"."refunds"("payment_id");
CREATE UNIQUE INDEX "refunds_provider_refund_id_key" ON "ingestdb"."refunds"("provider_refund_id");
CREATE INDEX "refunds_order_id_idx" ON "ingestdb"."refunds"("order_id");
CREATE INDEX "refunds_status_idx" ON "ingestdb"."refunds"("status");

ALTER TABLE "ingestdb"."refunds" ADD CONSTRAINT "refunds_order_id_fkey"
    FOREIGN KEY ("order_id") REFERENCES "ingestdb"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."refunds" ADD CONSTRAINT "refunds_payment_id_fkey"
    FOREIGN KEY ("payment_id") REFERENCES "ingestdb"."payments"("id") ON DELETE CASCADE ON UPDATE CASCADE;
