import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import configuration from './config/configuration';
import { PrismaModule } from './database/prisma.module';
import { AnnouncementsModule } from './features/announcements/announcements.module';
import { AuthModule } from './features/auth/auth.module';
import { CartModule } from './features/cart/cart.module';
import { CategoriesModule } from './features/categories/categories.module';
import { CouponsModule } from './features/coupons/coupons.module';
import { SettingsModule } from './features/settings/settings.module';
import { SizeGuidesModule } from './features/size-guides/size-guides.module';
import { GuidesModule } from './features/guides/guides.module';
import { GeoModule } from './features/geo/geo.module';
import { HomeSectionsModule } from './features/home-sections/home-sections.module';
import { HeroSlidesModule } from './features/hero-slides/hero-slides.module';
import { MediaModule } from './features/media/media.module';
import { MenuModule } from './features/menu/menu.module';
import { OrdersModule } from './features/orders/orders.module';
import { PaymentsModule } from './features/payments/payments.module';
import { ProductsModule } from './features/products/products.module';
import { ReviewsModule } from './features/reviews/reviews.module';
import { EnquiriesModule } from './features/enquiries/enquiries.module';
import { NewsletterModule } from './features/newsletter/newsletter.module';
import { UsersModule } from './features/users/users.module';
import { WishlistModule } from './features/wishlist/wishlist.module';
import { SeoModule } from './features/seo/seo.module';
import { ReturnsModule } from './features/returns/returns.module';
import { AddressesModule } from './features/addresses/addresses.module';
import { MailModule } from './mail/mail.module';
import { StorageModule } from './storage/storage.module';
import { LoggerMiddleware } from './middlewares/logger.middleware';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
    PrismaModule,
    StorageModule,
    MailModule,
    AuthModule,
    UsersModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    OrdersModule,
    PaymentsModule,
    ReviewsModule,
    WishlistModule,
    ReturnsModule,
    AddressesModule,
    EnquiriesModule,
    NewsletterModule,
    CouponsModule,
    SettingsModule,
    SizeGuidesModule,
    GuidesModule,
    HomeSectionsModule,
    AnnouncementsModule,
    MenuModule,
    MediaModule,
    HeroSlidesModule,
    GeoModule,
    SeoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*path');
  }
}
