-- Shoppers can switch the newsletter on from Account Settings.
ALTER TABLE "ingestdb"."newsletter_subscribers" DROP CONSTRAINT "newsletter_subscribers_source_chk";
ALTER TABLE "ingestdb"."newsletter_subscribers"
  ADD CONSTRAINT "newsletter_subscribers_source_chk" CHECK ("source" IN ('FOOTER', 'HOME', 'CHECKOUT', 'ACCOUNT'));
