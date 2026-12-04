-- Admin orders: courier / tracking / private note, an order history (order_events)
-- and the delivery name + phone on semantic.order_summary for the admin list.
-- AlterTable
ALTER TABLE "ingestdb"."orders" ADD COLUMN     "admin_note" TEXT,
ADD COLUMN     "courier" TEXT,
ADD COLUMN     "tracking_number" TEXT;

-- CreateTable
CREATE TABLE "ingestdb"."order_events" (
    "id" UUID NOT NULL,
    "order_id" TEXT NOT NULL,
    "status" "ingestdb"."OrderStatus" NOT NULL,
    "note" TEXT,
    "actor" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "order_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "order_events_order_id_created_at_idx" ON "ingestdb"."order_events"("order_id", "created_at");

-- AddForeignKey
ALTER TABLE "ingestdb"."order_events" ADD CONSTRAINT "order_events_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "ingestdb"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;



ALTER TABLE "ingestdb"."orders"
  ADD CONSTRAINT "orders_courier_len_chk" CHECK ("courier" IS NULL OR char_length(btrim("courier")) BETWEEN 1 AND 60),
  ADD CONSTRAINT "orders_tracking_len_chk" CHECK ("tracking_number" IS NULL OR char_length(btrim("tracking_number")) BETWEEN 1 AND 60),
  ADD CONSTRAINT "orders_admin_note_len_chk" CHECK ("admin_note" IS NULL OR char_length("admin_note") <= 1000);
ALTER TABLE "ingestdb"."order_events"
  ADD CONSTRAINT "order_events_note_len_chk" CHECK ("note" IS NULL OR char_length("note") <= 1000);

-- Existing orders start their history with "placed".
INSERT INTO "ingestdb"."order_events" ("id", "order_id", "status", "created_at")
SELECT gen_random_uuid(), o."id", 'PENDING', o."created_at" FROM "ingestdb"."orders" o;

-- order_summary gains the delivery name and phone (appended columns: CREATE OR REPLACE keeps dependants).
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
  o."shipping_address" ->> 'phone'           AS "phone"
FROM "ingestdb"."orders" o
LEFT JOIN "ingestdb"."users" u ON u."id" = o."user_id"
LEFT JOIN (
  SELECT "order_id", COUNT(*) AS "line_count", SUM("quantity") AS "item_count"
  FROM "ingestdb"."order_items"
  GROUP BY "order_id"
) li ON li."order_id" = o."id";
