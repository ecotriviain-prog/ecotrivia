-- Gift notes: an optional message packed with an order, offered only while the admin has turned
-- gift notes on in the new one-row store_settings table (everything there starts OFF).
-- order_summary gains is_gift for the admin list (appended column, so dependants are kept).

-- AlterTable
ALTER TABLE "ingestdb"."orders" ADD COLUMN     "gift_message" TEXT;

-- CreateTable
CREATE TABLE "ingestdb"."store_settings" (
    "id" SMALLINT NOT NULL DEFAULT 1,
    "gift_notes" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "updated_by" TEXT,

    CONSTRAINT "store_settings_pkey" PRIMARY KEY ("id")
);


ALTER TABLE "ingestdb"."store_settings"
  ADD CONSTRAINT "store_settings_one_row_chk" CHECK ("id" = 1),
  ALTER COLUMN "updated_at" SET DEFAULT CURRENT_TIMESTAMP;
INSERT INTO "ingestdb"."store_settings" ("id") VALUES (1);

ALTER TABLE "ingestdb"."orders"
  ADD CONSTRAINT "orders_gift_message_len_chk"
  CHECK ("gift_message" IS NULL OR char_length(btrim("gift_message")) BETWEEN 1 AND 250);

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
  (o."gift_message" IS NOT NULL)             AS "is_gift"
FROM "ingestdb"."orders" o
LEFT JOIN "ingestdb"."users" u ON u."id" = o."user_id"
LEFT JOIN (
  SELECT "order_id", COUNT(*) AS "line_count", SUM("quantity") AS "item_count"
  FROM "ingestdb"."order_items"
  GROUP BY "order_id"
) li ON li."order_id" = o."id";
