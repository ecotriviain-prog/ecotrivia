-- Refunds for returns. A payment can now have several refunds: at most one for the order's
-- cancellation (return_id NULL, as before) and one per return request (part of the payment).
-- Cash-on-delivery returns are refunded by hand to the UPI ID the customer gave.

ALTER TABLE "ingestdb"."refunds" ADD COLUMN "return_id" TEXT;
DROP INDEX "ingestdb"."refunds_payment_id_key";
CREATE INDEX "refunds_payment_id_idx" ON "ingestdb"."refunds"("payment_id");
-- One cancellation refund per payment (so a retry can never refund twice), one refund per return.
CREATE UNIQUE INDEX "refunds_payment_id_cancel_key" ON "ingestdb"."refunds"("payment_id") WHERE "return_id" IS NULL;
CREATE UNIQUE INDEX "refunds_return_id_key" ON "ingestdb"."refunds"("return_id");
ALTER TABLE "ingestdb"."refunds" ADD CONSTRAINT "refunds_return_id_fkey"
    FOREIGN KEY ("return_id") REFERENCES "ingestdb"."return_requests"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Cash on delivery: where the customer wants the money, and the team's record of paying it.
ALTER TABLE "ingestdb"."return_requests" ADD COLUMN "refund_upi" TEXT;
ALTER TABLE "ingestdb"."return_requests" ADD COLUMN "refund_reference" TEXT;
ALTER TABLE "ingestdb"."return_requests" ADD COLUMN "refunded_at" TIMESTAMPTZ(3);

-- order_summary.refund_status: failed / pending / processed now include return refunds;
-- NEEDED still means "cancelled after an online payment and never refunded".
CREATE OR REPLACE VIEW "semantic"."order_summary" AS
SELECT
  o."id",
  o."user_id",
  u."name"                                   AS "customer_name",
  o."email",
  o."status",
  o."payment_method",
  COALESCE(li."line_count", 0)::int          AS "line_count",
  COALESCE(li."item_count", 0)::int          AS "item_count",
  o."subtotal",
  o."shipping",
  o."total",
  o."shipping_address" ->> 'city'            AS "ship_city",
  o."shipping_address" ->> 'state'           AS "ship_state",
  o."created_at",
  o."shipping_address" ->> 'fullName'        AS "ship_name",
  o."shipping_address" ->> 'phone'           AS "phone",
  (o."gift_message" IS NOT NULL)             AS "is_gift",
  CASE
    WHEN rf."failed" > 0 THEN 'FAILED'
    WHEN o."status" = 'CANCELLED' AND pp."unrefunded" > 0 THEN 'NEEDED'
    WHEN rf."pending" > 0 THEN 'PENDING'
    WHEN rf."processed" > 0 THEN 'PROCESSED'
  END                                        AS "refund_status"
FROM "ingestdb"."orders" o
LEFT JOIN "ingestdb"."users" u ON u."id" = o."user_id"
LEFT JOIN (
  SELECT "order_id", COUNT(*) AS "line_count", SUM("quantity") AS "item_count"
  FROM "ingestdb"."order_items"
  GROUP BY "order_id"
) li ON li."order_id" = o."id"
LEFT JOIN (
  SELECT "order_id",
         COUNT(*) FILTER (WHERE "status" = 'FAILED')    AS "failed",
         COUNT(*) FILTER (WHERE "status" = 'PENDING')   AS "pending",
         COUNT(*) FILTER (WHERE "status" = 'PROCESSED') AS "processed"
  FROM "ingestdb"."refunds"
  GROUP BY "order_id"
) rf ON rf."order_id" = o."id"
LEFT JOIN (
  -- Paid online payments with no cancellation refund.
  SELECT p."order_id", COUNT(*) AS "unrefunded"
  FROM "ingestdb"."payments" p
  LEFT JOIN "ingestdb"."refunds" r ON r."payment_id" = p."id" AND r."return_id" IS NULL
  WHERE p."status" = 'PAID' AND r."id" IS NULL
  GROUP BY p."order_id"
) pp ON pp."order_id" = o."id";
