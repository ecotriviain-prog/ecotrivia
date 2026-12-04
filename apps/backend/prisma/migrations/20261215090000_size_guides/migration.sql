-- Size guides: shared charts (name, column headings, rows of cells, how-to-measure note) picked on
-- products. A chart can't be deleted while products use it (RESTRICT).
-- AlterTable
ALTER TABLE "ingestdb"."products" ADD COLUMN     "size_guide_id" UUID;

-- CreateTable
CREATE TABLE "ingestdb"."size_guides" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "columns" TEXT[],
    "rows" JSONB NOT NULL,
    "note" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "size_guides_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "size_guides_name_key" ON "ingestdb"."size_guides"("name");

-- CreateIndex
CREATE INDEX "products_size_guide_id_idx" ON "ingestdb"."products"("size_guide_id");

-- AddForeignKey
ALTER TABLE "ingestdb"."products" ADD CONSTRAINT "products_size_guide_id_fkey" FOREIGN KEY ("size_guide_id") REFERENCES "ingestdb"."size_guides"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "ingestdb"."size_guides"
  ADD CONSTRAINT "size_guides_name_len_chk" CHECK (char_length(btrim("name")) BETWEEN 2 AND 60),
  ADD CONSTRAINT "size_guides_columns_chk" CHECK (cardinality("columns") BETWEEN 2 AND 6),
  ADD CONSTRAINT "size_guides_rows_chk" CHECK (jsonb_typeof("rows") = 'array' AND jsonb_array_length("rows") BETWEEN 1 AND 15),
  ADD CONSTRAINT "size_guides_note_len_chk" CHECK ("note" IS NULL OR char_length("note") <= 400);
