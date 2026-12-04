-- Newsletter sign-ups (footer and home page), managed in /admin/subscribers.

-- CreateEnum
CREATE TYPE "ingestdb"."SubscriberStatus" AS ENUM ('SUBSCRIBED', 'UNSUBSCRIBED');

-- CreateTable
CREATE TABLE "ingestdb"."newsletter_subscribers" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "status" "ingestdb"."SubscriberStatus" NOT NULL DEFAULT 'SUBSCRIBED',
    "source" TEXT NOT NULL,
    "unsubscribed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "ingestdb"."newsletter_subscribers"("email");

-- CreateIndex
CREATE INDEX "newsletter_subscribers_status_created_at_idx" ON "ingestdb"."newsletter_subscribers"("status", "created_at");


ALTER TABLE "ingestdb"."newsletter_subscribers"
  ADD CONSTRAINT "newsletter_subscribers_email_chk" CHECK ("email" = lower("email") AND char_length("email") BETWEEN 3 AND 200 AND "email" LIKE '%_@_%'),
  ADD CONSTRAINT "newsletter_subscribers_source_chk" CHECK ("source" IN ('FOOTER', 'HOME'));
