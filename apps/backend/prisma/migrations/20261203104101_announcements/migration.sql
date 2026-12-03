-- CreateTable
CREATE TABLE "ingestdb"."announcements" (
    "id" UUID NOT NULL,
    "message" TEXT NOT NULL,
    "emoji" TEXT,
    "link_url" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "starts_at" TIMESTAMPTZ(3),
    "ends_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "announcements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "announcements_is_active_sort_order_idx" ON "ingestdb"."announcements"("is_active", "sort_order");

-- ─── Rules (hand-written) ───
ALTER TABLE "ingestdb"."announcements"
  ADD CONSTRAINT "announcements_message_len_chk" CHECK (char_length(btrim("message")) BETWEEN 1 AND 140),
  ADD CONSTRAINT "announcements_window_chk"      CHECK ("starts_at" IS NULL OR "ends_at" IS NULL OR "ends_at" > "starts_at");

-- ─── semantic.active_announcements: what the storefront shows right now ───
CREATE OR REPLACE VIEW "semantic"."active_announcements" AS
SELECT
  a."id",
  a."message",
  a."emoji",
  a."link_url",
  a."sort_order"
FROM "ingestdb"."announcements" a
WHERE a."is_active"
  AND (a."starts_at" IS NULL OR a."starts_at" <= now())
  AND (a."ends_at"   IS NULL OR a."ends_at"   >  now());
