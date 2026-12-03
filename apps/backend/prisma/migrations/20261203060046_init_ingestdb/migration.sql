-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "ingestdb";

-- CreateEnum
CREATE TYPE "ingestdb"."UserRole" AS ENUM ('CUSTOMER', 'ADMIN');

-- CreateEnum
CREATE TYPE "ingestdb"."OrderStatus" AS ENUM ('PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "ingestdb"."PaymentMethod" AS ENUM ('COD', 'CARD', 'UPI');

-- CreateTable
CREATE TABLE "ingestdb"."users" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "ingestdb"."UserRole" NOT NULL DEFAULT 'CUSTOMER',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."categories" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."products" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "price" DECIMAL(10,2) NOT NULL,
    "compare_at_price" DECIMAL(10,2),
    "category_id" UUID NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,
    "rating" DECIMAL(2,1) NOT NULL DEFAULT 0,
    "review_count" INTEGER NOT NULL DEFAULT 0,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."product_images" (
    "id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "alt" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "product_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."carts" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "carts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."cart_items" (
    "cart_id" UUID NOT NULL,
    "product_id" UUID NOT NULL,
    "quantity" INTEGER NOT NULL,
    "added_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cart_items_pkey" PRIMARY KEY ("cart_id","product_id")
);

-- CreateTable
CREATE TABLE "ingestdb"."orders" (
    "id" TEXT NOT NULL,
    "user_id" UUID,
    "email" TEXT NOT NULL,
    "status" "ingestdb"."OrderStatus" NOT NULL DEFAULT 'PENDING',
    "payment_method" "ingestdb"."PaymentMethod" NOT NULL,
    "shipping_address" JSONB NOT NULL,
    "subtotal" DECIMAL(10,2) NOT NULL,
    "shipping" DECIMAL(10,2) NOT NULL,
    "total" DECIMAL(10,2) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestdb"."order_items" (
    "order_id" TEXT NOT NULL,
    "line_no" INTEGER NOT NULL,
    "product_id" UUID,
    "product_slug" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "unit_price" DECIMAL(10,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "image_url" TEXT,

    CONSTRAINT "order_items_pkey" PRIMARY KEY ("order_id","line_no")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "ingestdb"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "ingestdb"."categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "products_slug_key" ON "ingestdb"."products"("slug");

-- CreateIndex
CREATE INDEX "products_category_id_idx" ON "ingestdb"."products"("category_id");

-- CreateIndex
CREATE INDEX "products_is_featured_idx" ON "ingestdb"."products"("is_featured");

-- CreateIndex
CREATE INDEX "product_images_product_id_position_idx" ON "ingestdb"."product_images"("product_id", "position");

-- CreateIndex
CREATE INDEX "carts_user_id_idx" ON "ingestdb"."carts"("user_id");

-- CreateIndex
CREATE INDEX "cart_items_product_id_idx" ON "ingestdb"."cart_items"("product_id");

-- CreateIndex
CREATE INDEX "orders_user_id_idx" ON "ingestdb"."orders"("user_id");

-- CreateIndex
CREATE INDEX "orders_created_at_idx" ON "ingestdb"."orders"("created_at");

-- CreateIndex
CREATE INDEX "order_items_product_id_idx" ON "ingestdb"."order_items"("product_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."products" ADD CONSTRAINT "products_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "ingestdb"."categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."product_images" ADD CONSTRAINT "product_images_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."carts" ADD CONSTRAINT "carts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."cart_items" ADD CONSTRAINT "cart_items_cart_id_fkey" FOREIGN KEY ("cart_id") REFERENCES "ingestdb"."carts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."cart_items" ADD CONSTRAINT "cart_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."orders" ADD CONSTRAINT "orders_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "ingestdb"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."order_items" ADD CONSTRAINT "order_items_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "ingestdb"."orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ingestdb"."order_items" ADD CONSTRAINT "order_items_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "ingestdb"."products"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ─── Data-integrity rules (hand-written; Prisma has no syntax for CHECK constraints) ───
ALTER TABLE "ingestdb"."products"
  ADD CONSTRAINT "products_price_nonneg_chk"          CHECK ("price" >= 0),
  ADD CONSTRAINT "products_compare_at_price_chk"      CHECK ("compare_at_price" IS NULL OR "compare_at_price" >= 0),
  ADD CONSTRAINT "products_stock_nonneg_chk"          CHECK ("stock" >= 0),
  ADD CONSTRAINT "products_rating_range_chk"          CHECK ("rating" BETWEEN 0 AND 5),
  ADD CONSTRAINT "products_review_count_nonneg_chk"   CHECK ("review_count" >= 0);

ALTER TABLE "ingestdb"."cart_items"
  ADD CONSTRAINT "cart_items_quantity_pos_chk"        CHECK ("quantity" > 0);

ALTER TABLE "ingestdb"."orders"
  ADD CONSTRAINT "orders_amounts_nonneg_chk"          CHECK ("subtotal" >= 0 AND "shipping" >= 0 AND "total" >= 0);

ALTER TABLE "ingestdb"."order_items"
  ADD CONSTRAINT "order_items_quantity_pos_chk"       CHECK ("quantity" > 0),
  ADD CONSTRAINT "order_items_unit_price_nonneg_chk"  CHECK ("unit_price" >= 0);
