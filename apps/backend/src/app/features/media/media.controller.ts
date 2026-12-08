import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { cleanPhotoCredit, MEDIA_MAX_BYTES, PhotoCredit } from '@ecotrivia/shared-utility';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { StorageService } from '../../storage/storage.service';
import { UploadMediaDto } from './dto/upload-media.dto';
import { MEDIA_KEY_PATTERN, MediaService, UploadedImage } from './media.service';

/**
 * Public: streams an image from the private B2 bucket. Keys carry a content hash, so
 * browsers (and later a CDN) may cache each one for a year.
 */
@Controller('media')
export class MediaController {
  constructor(private readonly storage: StorageService) {}

  @Get('*path')
  async serve(@Param('path') path: string | string[], @Res() res: Response) {
    const key = Array.isArray(path) ? path.join('/') : path;
    if (!MEDIA_KEY_PATTERN.test(key)) throw new NotFoundException('Image not found');
    const file = await this.storage.get(key);
    res.set({
      'Content-Type': file.contentType ?? 'image/webp',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
      // Images are shown on the storefront origin, which differs from the API's in development.
      'Cross-Origin-Resource-Policy': 'cross-origin',
      // Public images: any page may draw them, e.g. as textures in the 3D virtual store. One fixed value,
      // so a cached copy works whichever page asked for it first.
      'Access-Control-Allow-Origin': '*',
      ...(file.contentLength !== undefined && { 'Content-Length': String(file.contentLength) }),
      ...(file.etag && { ETag: file.etag }),
    });
    file.body.on('error', () => res.destroy());
    file.body.pipe(res);
  }
}

/** Admin: upload an image (multipart field "file" + "kind") and discard unsaved ones. */
@Controller('admin/media')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminMediaController {
  constructor(private readonly media: MediaService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MEDIA_MAX_BYTES, files: 1 } }))
  upload(@UploadedFile() file: UploadedImage | undefined, @Body() dto: UploadMediaDto) {
    return this.media.upload(file, dto.kind, undefined, parseCredit(dto.credit));
  }

  @Delete(':id')
  @HttpCode(204)
  discard(@Param('id') id: string) {
    return this.media.discard(id);
  }
}

/** The upload's credit field: JSON text checked by cleanPhotoCredit (400 when it doesn't fit). */
function parseCredit(raw?: string): PhotoCredit | undefined {
  if (!raw?.trim()) return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new BadRequestException('Photo credit must be JSON');
  }
  const { value, error } = cleanPhotoCredit(parsed);
  if (error) throw new BadRequestException(error);
  return value;
}
