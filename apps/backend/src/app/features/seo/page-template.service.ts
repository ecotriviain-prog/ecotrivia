import { readFile, stat } from 'node:fs/promises';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { isUsableTemplate } from './render-html';

/**
 * The storefront's built index.html, which every rendered page starts from.
 *
 * On the server it comes from the web container (SEO_TEMPLATE_URL, e.g. http://web:8081/index.html),
 * asked again on every page with If-None-Match, so a deploy's new script names show at once.
 * Locally it is read from a file (default: the storefront's dist/index.html, after `vite build`).
 */
@Injectable()
export class PageTemplateService {
  private readonly logger = new Logger(PageTemplateService.name);
  private cached?: { html: string; etag?: string; mtimeMs?: number };

  constructor(private readonly config: ConfigService) {}

  /** The template, or undefined when it can't be had (the web server then serves the plain app). */
  async get(): Promise<string | undefined> {
    const source = this.config.get<string>('seo.templateSource') ?? '';
    try {
      const html = /^https?:\/\//.test(source) ? await this.fromUrl(source) : await this.fromFile(source);
      if (!isUsableTemplate(html)) {
        this.logger.error(`index.html from ${source} lacks <title>, </head> or <div id="root"></div>`);
        return undefined;
      }
      return html;
    } catch (err) {
      this.logger.warn(`Can't read the page template from ${source}: ${(err as Error).message}`);
      return undefined;
    }
  }

  private async fromUrl(url: string): Promise<string> {
    const res = await fetch(url, {
      headers: this.cached?.etag ? { 'If-None-Match': this.cached.etag } : {},
      signal: AbortSignal.timeout(2000),
    });
    if (res.status === 304 && this.cached) return this.cached.html;
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();
    this.cached = { html, etag: res.headers.get('etag') ?? undefined };
    return html;
  }

  private async fromFile(path: string): Promise<string> {
    const { mtimeMs } = await stat(path);
    if (this.cached?.mtimeMs === mtimeMs) return this.cached.html;
    const html = await readFile(path, 'utf8');
    this.cached = { html, mtimeMs };
    return html;
  }
}
