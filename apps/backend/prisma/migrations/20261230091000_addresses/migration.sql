-- Saved delivery addresses for signed-in shoppers.
CREATE TABLE "ingestdb"."addresses" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "label" TEXT,
    "full_name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "line2" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postal_code" TEXT NOT NULL,
    "is_default" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "addresses_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "addresses_user_id_created_at_idx" ON "ingestdb"."addresses"("user_id", "created_at");
-- At most one default address per shopper.
CREATE UNIQUE INDEX "addresses_one_default_per_user" ON "ingestdb"."addresses"("user_id") WHERE "is_default";

ALTER TABLE "ingestdb"."addresses" ADD CONSTRAINT "addresses_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
