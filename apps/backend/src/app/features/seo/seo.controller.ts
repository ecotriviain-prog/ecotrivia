import { Controller, Get, Headers, Logger, Param, Res } from '@nestjs/common';
import type { Response } from 'express';
import { PageTemplateService } from './page-template.service';
import { SeoPagesService } from './seo-pages.service';
import { SitemapService } from './sitemap.service';
import { MerchantFeedService } from './merchant-feed.service';
import { ShareImageService } from './share-image.service';

/**
 * Every storefront page, as HTML. Caddy sends each page address here (not files, not /api),
 * passing the address the browser asked for in X-Page-Path; see deploy/aws/Caddyfile.
 */
@Controller('seo')
export class SeoController {
  private readonly logger = new Logger(SeoController.name);

  constructor(
    private readonly template: PageTemplateService,
    private readonly pages: SeoPagesService,
    private readonly sitemap: SitemapService,
    private readonly merchantFeed: MerchantFeedService,
    private readonly shareImages: ShareImageService,
  ) {}

  /** A store photo as a JPEG link preview (see ShareImageService). Keys carry a content hash: cached for a year. */
  @Get('share-image/*path')
  async shareImage(@Param('path') path: string | string[], @Res() res: Response) {
    const jpeg = await this.shareImages.jpeg(Array.isArray(path) ? path.join('/') : path);
    return res
      .status(200)
      .type('image/jpeg')
      .set({ 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' })
      .send(jpeg);
  }

  /** /merchant-feed.xml (Caddy forwards it here): products for Google Merchant Center. */
  @Get('merchant-feed.xml')
  async merchantFeedXml(@Res() res: Response) {
    const xml = await this.merchantFeed.xml();
    return res.status(200).type('application/xml').set('Cache-Control', 'public, max-age=1800').send(xml);
  }

  /** /sitemap.xml (Caddy forwards it here). */
  @Get('sitemap.xml')
  async sitemapXml(@Res() res: Response) {
    const xml = await this.sitemap.xml();
    return res.status(200).type('application/xml').set('Cache-Control', 'public, max-age=3600').send(xml);
  }

  @Get('page')
  async page(@Headers('x-page-path') address: string | undefined, @Res() res: Response) {
    const template = await this.template.get();
    // 503 tells Caddy to serve the plain index.html itself: the store keeps working.
    if (!template) return res.status(503).type('text/plain').send('Page template unavailable');

    res.set('Cache-Control', 'no-cache').type('html');
    try {
      const { status, html, location } = await this.pages.render((address ?? '/').slice(0, 2000), template);
      if (location) return res.redirect(status, location);
      return res.status(status).send(html);
    } catch (err) {
      // A database hiccup shouldn't take a page down: the app fetches its own data anyway.
      this.logger.error(`Couldn't render ${address}: ${(err as Error).message}`);
      return res.status(200).send(template);
    }
  }
}
