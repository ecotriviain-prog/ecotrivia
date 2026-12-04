-- Customers' review photos are a new media kind ('review').
ALTER TABLE "ingestdb"."media_assets" DROP CONSTRAINT "media_assets_kind_chk";
ALTER TABLE "ingestdb"."media_assets"
  ADD CONSTRAINT "media_assets_kind_chk" CHECK ("kind" IN ('hero-desktop', 'hero-mobile', 'product', 'promo', 'tile', 'logo', 'review'));
