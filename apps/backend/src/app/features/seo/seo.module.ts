import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { MenuModule } from '../menu/menu.module';
import { ProductsModule } from '../products/products.module';
import { AnnouncementsModule } from '../announcements/announcements.module';
import { GuidesModule } from '../guides/guides.module';
import { HeroSlidesModule } from '../hero-slides/hero-slides.module';
import { HomeSectionsModule } from '../home-sections/home-sections.module';
import { ReviewsModule } from '../reviews/reviews.module';
import { SettingsModule } from '../settings/settings.module';
import { PageTemplateService } from './page-template.service';
import { SeoController } from './seo.controller';
import { SeoPagesService } from './seo-pages.service';
import { SitemapService } from './sitemap.service';
import { MerchantFeedService } from './merchant-feed.service';
import { ShareImageService } from './share-image.service';

/** Storefront pages as real HTML for search engines and link previews. */
@Module({
  imports: [ProductsModule, CategoriesModule, MenuModule, SettingsModule, ReviewsModule, AnnouncementsModule, HeroSlidesModule, HomeSectionsModule, GuidesModule],
  controllers: [SeoController],
  providers: [PageTemplateService, SeoPagesService, SitemapService, MerchantFeedService, ShareImageService],
})
export class SeoModule {}
