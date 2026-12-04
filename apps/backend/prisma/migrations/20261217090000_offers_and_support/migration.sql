-- Product page: coupons the admin chooses to list under "Offers for you", and a support
-- contact (WhatsApp, phone, email, hours) for the help banner. Both off until the admin sets them.

-- AlterTable
ALTER TABLE "ingestdb"."coupons" ADD COLUMN     "show_on_store" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "ingestdb"."store_settings" ADD COLUMN     "support_email" TEXT,
ADD COLUMN     "support_hours" TEXT,
ADD COLUMN     "support_phone" TEXT,
ADD COLUMN     "support_whatsapp" TEXT;

ALTER TABLE "ingestdb"."store_settings"
  ADD CONSTRAINT store_settings_support_chk CHECK (
    (support_whatsapp IS NULL OR support_whatsapp ~ '^[6-9][0-9]{9}$')
    AND (support_phone IS NULL OR support_phone ~ '^[1-9][0-9]{9}$')
    AND (support_email IS NULL OR (char_length(support_email) <= 120 AND support_email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'))
    AND (support_hours IS NULL OR char_length(support_hours) BETWEEN 1 AND 60)
  );
