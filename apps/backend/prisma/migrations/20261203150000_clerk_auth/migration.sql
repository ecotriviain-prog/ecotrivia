-- Clerk now owns sign-in (passwords, email codes, Google). Our users table keeps the
-- shop profile and links to the Clerk account by clerk_user_id.

ALTER TABLE "ingestdb"."users" DROP CONSTRAINT IF EXISTS "users_admin_no_password_chk";

-- DropIndex
DROP INDEX "ingestdb"."users_google_id_key";

-- AlterTable
ALTER TABLE "ingestdb"."users" DROP COLUMN "google_id",
DROP COLUMN "password_hash",
ADD COLUMN     "clerk_user_id" TEXT;

-- Clerk ids look like user_2abc...
ALTER TABLE "ingestdb"."users"
  ADD CONSTRAINT "users_clerk_user_id_format_chk" CHECK ("clerk_user_id" IS NULL OR "clerk_user_id" ~ '^user_[A-Za-z0-9]+$');

-- DropTable: admin one-time codes are sent by Clerk now.
DROP TABLE "ingestdb"."login_codes";

-- CreateIndex
CREATE UNIQUE INDEX "users_clerk_user_id_key" ON "ingestdb"."users"("clerk_user_id");
