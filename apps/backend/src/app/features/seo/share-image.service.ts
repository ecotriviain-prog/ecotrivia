import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import { StorageService } from '../../storage/storage.service';
import { MEDIA_KEY_PATTERN } from '../media/media.service';

/** Link previews: 1200 × 630, the shape WhatsApp, Facebook and X show largest. */
export const SHARE_SIZE = { width: 1200, height: 630 };
/** The logo's cream, around a photo that isn't 1200 × 630 itself. */
const BACKGROUND = '#FBF6EA';
/** Recently made previews kept in memory (each ~100 KB); the CDN/browser caches them for a year anyway. */
const CACHE_MAX = 100;

/**
 * Link-preview copies of store photos as JPEG. Photos are stored as WebP, which not every app shows
 * in previews (reports differ for WhatsApp); JPEG under ~300 KB works everywhere.
 * Served at /api/seo/share-image/<media key without .webp>.jpg.
 */
@Injectable()
export class ShareImageService {
  private readonly cache = new Map<string, Buffer>();

  constructor(
    private readonly config: ConfigService,
    private readonly storage: StorageService,
  ) {}

  /**
   * The preview address for a photo URL from MediaService (…/api/media/<key>), or undefined for
   * an address that isn't one of our stored photos.
   */
  urlFor(photoUrl: string, origin: string): string | undefined {
    const base = `${this.config.get<string>('storage.publicBaseUrl')}/`;
    if (!photoUrl.startsWith(base)) return undefined;
    const key = photoUrl.slice(base.length);
    if (!MEDIA_KEY_PATTERN.test(key)) return undefined;
    return `${origin}/api/seo/share-image/${key.replace(/\.webp$/, '.jpg')}`;
  }

  /** The JPEG for `<key>.jpg` (404 for anything that isn't a stored photo). */
  async jpeg(path: string): Promise<Buffer> {
    const key = path.replace(/\.jpg$/, '.webp');
    if (!path.endsWith('.jpg') || !MEDIA_KEY_PATTERN.test(key)) throw new NotFoundException('Image not found');
    const hit = this.cache.get(key);
    if (hit) return hit;

    const file = await this.storage.get(key);
    const chunks: Buffer[] = [];
    for await (const chunk of file.body) chunks.push(Buffer.from(chunk));
    const out = await sharp(Buffer.concat(chunks))
      .resize({ ...SHARE_SIZE, fit: 'contain', background: BACKGROUND })
      .flatten({ background: BACKGROUND })
      .jpeg({ quality: 82, mozjpeg: true })
      .toBuffer();

    this.cache.set(key, out);
    if (this.cache.size > CACHE_MAX) this.cache.delete(this.cache.keys().next().value!);
    return out;
  }
}
