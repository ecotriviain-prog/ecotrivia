-- AlterTable
ALTER TABLE "ingestdb"."users" ADD COLUMN     "google_id" TEXT,
ADD COLUMN     "last_login_at" TIMESTAMPTZ(3),
ADD COLUMN     "phone" TEXT,
ALTER COLUMN "password_hash" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ingestdb"."login_codes" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "code_hash" TEXT NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "login_codes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "login_codes_email_created_at_idx" ON "ingestdb"."login_codes"("email", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "users_google_id_key" ON "ingestdb"."users"("google_id");

-- CreateIndex
CREATE INDEX "users_phone_idx" ON "ingestdb"."users"("phone");


-- ─── Admin access is email-code only (hand-written) ───
-- Remove the old dev placeholder admin, demote any other password-based admin,
-- then forbid admins from ever having a password.
DELETE FROM "ingestdb"."users" WHERE "email" = 'admin@ecotrivia.local';
UPDATE "ingestdb"."users" SET "role" = 'CUSTOMER' WHERE "role" = 'ADMIN' AND "password_hash" IS NOT NULL;

ALTER TABLE "ingestdb"."users"
  ADD CONSTRAINT "users_admin_no_password_chk" CHECK ("role" <> 'ADMIN' OR "password_hash" IS NULL),
  ADD CONSTRAINT "users_phone_format_chk"      CHECK ("phone" IS NULL OR "phone" ~ '^\+91[6-9][0-9]{9}$');

ALTER TABLE "ingestdb"."login_codes"
  ADD CONSTRAINT "login_codes_attempts_chk"    CHECK ("attempts" >= 0);
