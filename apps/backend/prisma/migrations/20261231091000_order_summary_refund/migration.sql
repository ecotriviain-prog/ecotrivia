-- order_summary gains refund_status for the admin list (appended column, so dependants are kept):
--   FAILED    a refund failed: the team refunds it by hand
--   NEEDED    cancelled after an online payment, but no refund was ever started
--   PENDING   refund on its way
--   PROCESSED money sent back
--   NULL      nothing to refund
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
  -- Paid online payments with no refund row at all.
  SELECT p."order_id", COUNT(*) AS "unrefunded"
  FROM "ingestdb"."payments" p
  LEFT JOIN "ingestdb"."refunds" r ON r."payment_id" = p."id"
  WHERE p."status" = 'PAID' AND r."id" IS NULL
  GROUP BY p."order_id"
) pp ON pp."order_id" = o."id";
