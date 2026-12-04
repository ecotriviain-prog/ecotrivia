-- Store promises move into store_settings: delivery fee and free-delivery amount (were fixed in code
-- at ₹79 below ₹999, kept as the starting values), the delivery-estimate plan (dispatch days, cut-off,
-- PIN zones; estimate shown only when estimate_on), returns window and plant guarantee (null = off).

ALTER TABLE "ingestdb"."store_settings"
  ADD COLUMN "delivery_fee" DECIMAL(10,2) NOT NULL DEFAULT 79,
  ADD COLUMN "free_delivery_over" DECIMAL(10,2) DEFAULT 999,
  ADD COLUMN "estimate_on" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "delivery_plan" JSONB NOT NULL DEFAULT '{"dispatchDays":1,"cutoffHour":14,"shipDays":[1,2,3,4,5,6],"zones":[{"label":"Your city","prefixes":[],"minDays":1,"maxDays":2},{"label":"Nearby","prefixes":[],"minDays":2,"maxDays":4}],"rest":{"minDays":4,"maxDays":8}}'::jsonb,
  ADD COLUMN "returns_days" SMALLINT,
  ADD COLUMN "guarantee_days" SMALLINT;

-- The plan's shape is checked by the API (settingsProblems in shared-utility); no DB default once filled.
ALTER TABLE "ingestdb"."store_settings" ALTER COLUMN "delivery_plan" DROP DEFAULT;

ALTER TABLE "ingestdb"."store_settings"
  ADD CONSTRAINT "store_settings_fee_chk" CHECK ("delivery_fee" BETWEEN 0 AND 1000),
  ADD CONSTRAINT "store_settings_free_over_chk" CHECK ("free_delivery_over" IS NULL OR "free_delivery_over" BETWEEN 1 AND 100000),
  ADD CONSTRAINT "store_settings_plan_chk" CHECK (jsonb_typeof("delivery_plan") = 'object'),
  ADD CONSTRAINT "store_settings_returns_chk" CHECK ("returns_days" IS NULL OR "returns_days" BETWEEN 1 AND 60),
  ADD CONSTRAINT "store_settings_guarantee_chk" CHECK ("guarantee_days" IS NULL OR "guarantee_days" BETWEEN 1 AND 15);
