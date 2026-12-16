-- Online payments (Razorpay): one row per payment attempt for an order.
CREATE TYPE "ingestdb"."PaymentStatus" AS ENUM ('CREATED', 'PAID', 'FAILED');

CREATE TABLE "ingestdb"."payments" (
    "id" UUID NOT NULL,
    "order_id" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "provider_order_id" TEXT NOT NULL,
    "provider_payment_id" TEXT,
    "amount" DECIMAL(10,2) NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" "ingestdb"."PaymentStatus" NOT NULL DEFAULT 'CREATED',
    "method" TEXT,
    "error" TEXT,
    "paid_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "payments_provider_order_id_key" ON "ingestdb"."payments"("provider_order_id");
CREATE UNIQUE INDEX "payments_provider_payment_id_key" ON "ingestdb"."payments"("provider_payment_id");
CREATE INDEX "payments_order_id_idx" ON "ingestdb"."payments"("order_id");

ALTER TABLE "ingestdb"."payments" ADD CONSTRAINT "payments_order_id_fkey"
    FOREIGN KEY ("order_id") REFERENCES "ingestdb"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
