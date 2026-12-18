import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import sharp from 'sharp';
import { MEDIA_MAX_BYTES, MEDIA_SPECS, MediaAsset, MediaKind, PhotoCredit } from '@ecotrivia/shared-utility';
import type { MediaAsset as MediaRow } from '../../../generated/prisma/client';
import { isUuid } from '../../database/db-utils';
import { PrismaService } from '../../database/prisma.service';
import { StorageService } from '../../storage/storage.service';

/** The parts of an uploaded file we use (multer's in-memory file). */
export interface UploadedImage {
  buffer: Buffer;
  size: number;
  originalname?: string;
}

/** A stored size as kept in media_assets.variants. */
interface StoredVariant {
  width: number;
  height: number;
  key: string;
  bytes: number;
}

/** Folder in the bucket per kind. */
const FOLDER: Record<MediaKind, string> = {
  'hero-desktop': 'hero/desktop',
  'hero-mobile': 'hero/mobile',
  product: 'products',
  promo: 'home/promo',
  tile: 'home/tile',
  logo: 'home/logo',
  review: 'reviews',
  return: 'returns',
};

/** Keys we serve: our own folders, lowercase, WebP only. Anything else is refused. */
export const MEDIA_KEY_PATTERN = /^[a-z0-9-]+(\/[a-z0-9-]+)*\/[a-f0-9]{16}-\d{2,4}\.webp$/;

const WEBP_QUALITY = 82;

// Small server: decode one image at a time and don't keep decoded pixels around.
sharp.concurrency(1);
sharp.cache(false);

/**
 * Image uploads. Checks what the file really is (not its name), crops it from the centre
 * to the kind's shape, stores each size as WebP in B2 and records it in ingestdb.media_assets.
 */
@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  /** `uploadedById`: the customer who uploaded it (review photos), else an admin upload. */
  async upload(file: UploadedImage | undefined, kind: MediaKind, uploadedById?: string, credit?: PhotoCredit): Promise<MediaAsset> {
    if (!file?.buffer?.length) throw new BadRequestException('Choose an image to upload');
    if (file.size > MEDIA_MAX_BYTES) throw new BadRequestException('The image is larger than 10 MB');
    const spec = MEDIA_SPECS[kind];

    const meta = await sharp(file.buffer, { limitInputPixels: 60_000_000 })
      .metadata()
      .catch(() => {
        throw new BadRequestException("That file isn't an image we can read. Use a JPG, PNG or WebP.");
      });
    if (!meta.format || !['jpeg', 'png', 'webp'].includes(meta.format)) {
      throw new BadRequestException('Use a JPG, PNG or WebP image');
    }

    // Photos from phones are often stored sideways with a "rotate me" flag: use the upright size.
    const turned = (meta.orientation ?? 1) >= 5;
    const width = (turned ? meta.height : meta.width) ?? 0;
    const height = (turned ? meta.width : meta.height) ?? 0;

    // Banners carry their words in the picture: a very different shape would lose them when trimmed.
    if ((kind === 'hero-desktop' || kind === 'hero-mobile') && Math.abs(width / height - spec.ratio) / spec.ratio > 0.25) {
      throw new BadRequestException(
        `This image is ${width} × ${height} px, far from the ${spec.ratioLabel} shape of a ${spec.label.toLowerCase()}. ` +
          `Trimming it would cut off its words: make a version in this shape (best ${spec.idealWidth} × ${spec.idealHeight} px).`,
      );
    }

    // Largest centred box with the kind's shape (the whole picture for kinds that keep their shape).
    const crop = spec.keepShape
      ? { width, height }
      : width / height > spec.ratio
        ? { width: Math.round(height * spec.ratio), height }
        : { width, height: Math.round(width / spec.ratio) };
    if (crop.width < spec.minWidth || crop.height < spec.minHeight) {
      throw new BadRequestException(
        `This image is ${width} × ${height} px, too small for a ${spec.label.toLowerCase()}. ` +
          `Use at least ${spec.minWidth} × ${spec.minHeight} px (best: ${spec.idealWidth} × ${spec.idealHeight} px, ${spec.ratioLabel}).`,
      );
    }
    const region = {
      left: Math.floor((width - crop.width) / 2),
      top: Math.floor((height - crop.height) / 2),
      ...crop,
    };

    // A fresh random name per upload: files never change once written (safe to cache forever),
    // and two uploads of the same picture never share files.
    const hash = randomBytes(8).toString('hex');
    const fitting = spec.widths.filter((w) => w <= crop.width);
    // Evidence photos smaller than the largest size are also kept at their own width, never only shrunk.
    const widths = spec.keepShape && crop.width < spec.widths[0] && !fitting.includes(crop.width) ? [crop.width, ...fitting] : fitting;
    const variants: StoredVariant[] = [];
    try {
      for (const w of widths) {
        const h = spec.keepShape ? Math.round((w * crop.height) / crop.width) : Math.round(w / spec.ratio);
        const body = await sharp(file.buffer, { limitInputPixels: 60_000_000 })
          .rotate()
          .extract(region)
          .resize(w, h)
          .webp({ quality: WEBP_QUALITY })
          .toBuffer();
        const key = `${FOLDER[kind]}/${hash}-${w}.webp`;
        await this.storage.put(key, body, 'image/webp');
        variants.push({ width: w, height: h, key, bytes: body.length });
      }
    } catch (err) {
      await this.storage.remove(variants.map((v) => v.key));
      this.logger.error(`Image upload failed: ${(err as Error).message}`);
      throw new BadRequestException("We couldn't save that image. Please try again.");
    }

    variants.sort((a, b) => a.width - b.width);
    const largest = variants[variants.length - 1];
    const row = await this.prisma.mediaAsset.create({
      data: {
        kind,
        width: largest.width,
        height: largest.height,
        variants: variants as unknown as object,
        originalName: file.originalname?.slice(0, 200) || null,
        uploadedById: uploadedById ?? null,
        ...(credit && { credit: credit as unknown as object }),
      },
    });
    return this.toAsset(row);
  }

  /** Deletes an image (DB row + files) unless something still uses it. */
  async removeIfUnused(id: string): Promise<boolean> {
    if (!isUuid(id)) return false;
    const row = await this.prisma.mediaAsset.findUnique({
      where: { id },
      include: { _count: { select: { heroDesktop: true, heroMobile: true, categoryImages: true, productImages: true, homeImages: true, homeMobileImages: true, guideCovers: true, reviewPhotos: true, returnPhotos: true } } },
    });
    if (!row || Object.values(row._count).some((n) => n > 0)) return false;
    await this.prisma.mediaAsset.delete({ where: { id } });
    await this.storage.remove(storedVariants(row).map((v) => v.key));
    return true;
  }

  /** Admin: drop an upload that was never saved into anything (e.g. the form was cancelled). */
  async discard(id: string): Promise<void> {
    if (!(await this.removeIfUnused(id))) {
      const exists = isUuid(id) && (await this.prisma.mediaAsset.count({ where: { id } }));
      if (!exists) throw new NotFoundException('Image not found');
      throw new BadRequestException('This image is in use, so it was kept');
    }
  }

  toAsset(row: MediaRow): MediaAsset {
    return {
      id: row.id,
      kind: row.kind as MediaKind,
      width: row.width,
      height: row.height,
      variants: storedVariants(row).map((v) => ({ width: v.width, height: v.height, url: this.storage.publicUrl(v.key) })),
      ...(row.credit && { credit: row.credit as unknown as PhotoCredit }),
    };
  }

  /** Turns view rows' [{ width, height, key }] into browser-ready variants. */
  urlsFor(variants: unknown) {
    return (variants as StoredVariant[]).map((v) => ({ width: v.width, height: v.height, url: this.storage.publicUrl(v.key) }));
  }
}

const storedVariants = (row: MediaRow): StoredVariant[] => row.variants as unknown as StoredVariant[];
