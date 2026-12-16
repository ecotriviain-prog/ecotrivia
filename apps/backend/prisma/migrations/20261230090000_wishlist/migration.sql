-- Wishlist: products a signed-in shopper saved for later.
CREATE TABLE "ingestdb"."wishlist_items" (
    "user_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wishlist_items_pkey" PRIMARY KEY ("user_id", "product_id")
);

CREATE INDEX "wishlist_items_user_id_created_at_idx" ON "ingestdb"."wishlist_items"("user_id", "created_at");
CREATE INDEX "wishlist_items_product_id_idx" ON "ingestdb"."wishlist_items"("product_id");

ALTER TABLE "ingestdb"."wishlist_items" ADD CONSTRAINT "wishlist_items_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ingestdb"."wishlist_items" ADD CONSTRAINT "wishlist_items_product_id_fkey"
    FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;
