import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CategoriesService } from '../categories/categories.service';
import { ProductsService } from '../products/products.service';
import { SettingsService } from '../settings/settings.service';
import { merchantFeedXml } from './merchant-feed';

/** Rebuilt at most this often (Google fetches it once a day; prices and stock change during the day). */
const CACHE_MS = 30 * 60_000;

/** /merchant-feed.xml: the product feed Google Merchant Center fetches on a schedule. */
@Injectable()
export class MerchantFeedService {
  private cached?: { at: number; xml: string };

  constructor(
    private readonly config: ConfigService,
    private readonly products: ProductsService,
    private readonly categories: CategoriesService,
    private readonly settings: SettingsService,
  ) {}

  async xml(): Promise<string> {
    if (this.cached && Date.now() - this.cached.at < CACHE_MS) return this.cached.xml;
    const [products, categories, settings] = await Promise.all([
      this.products.feedProducts(),
      this.categories.findAll(),
      this.settings.forStore(),
    ]);
    const xml = merchantFeedXml(products, {
      origin: (this.config.get<string>('frontendUrl') ?? '').replace(/\/+$/, ''),
      settings,
      categories: new Map(categories.map((c) => [c.id, { name: c.name, parentId: c.parentId }])),
    });
    this.cached = { at: Date.now(), xml };
    return xml;
  }
}
