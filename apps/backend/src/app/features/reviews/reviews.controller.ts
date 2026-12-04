import {
  Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, UploadedFile, UseGuards, UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MEDIA_MAX_BYTES } from '@ecotrivia/shared-utility';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { TryLimiter } from '../coupons/try-limiter';
import { MediaService, UploadedImage } from '../media/media.service';
import { AdminReviewQueryDto, ReviewQueryDto, ReviewStatusDto, SaveReviewDto } from './dto/review.dto';
import { ReviewsService } from './reviews.service';

/** Shoppers read a product's reviews; signed-in buyers write, change and delete their own. */
@Controller('products/:slug/reviews')
export class ProductReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get()
  list(@Param('slug') slug: string, @Query() q: ReviewQueryDto) {
    return this.reviews.list(slug, q.sort, q.page);
  }

  @Get('mine')
  @UseGuards(AuthGuard)
  mine(@Param('slug') slug: string, @CurrentUser() user: AuthUser) {
    return this.reviews.mine(user.sub, slug);
  }

  @Put('mine')
  @UseGuards(AuthGuard)
  save(@Param('slug') slug: string, @Body() dto: SaveReviewDto, @CurrentUser() user: AuthUser) {
    return this.reviews.save(user.sub, slug, dto);
  }

  @Delete('mine')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  remove(@Param('slug') slug: string, @CurrentUser() user: AuthUser) {
    return this.reviews.removeMine(user.sub, slug);
  }
}

/** Review photos: customers who have received an order upload them (multipart field "file"). */
@Controller('reviews/photos')
@UseGuards(AuthGuard)
export class ReviewPhotosController {
  /** 20 photos an hour per customer. */
  private readonly limiter = new TryLimiter(20, 60 * 60_000);

  constructor(
    private readonly reviews: ReviewsService,
    private readonly media: MediaService,
  ) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MEDIA_MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: UploadedImage | undefined, @CurrentUser() user: AuthUser) {
    await this.reviews.assertMayUpload(user.sub);
    this.limiter.take(user.sub);
    return this.media.upload(file, 'review', user.sub);
  }

  @Delete(':id')
  @HttpCode(204)
  discard(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.reviews.discardPhoto(user.sub, id);
  }
}

/** Admin: every review, newest first; hide, show again or delete. */
@Controller('admin/reviews')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Get()
  list(@Query() q: AdminReviewQueryDto) {
    return this.reviews.adminList(q);
  }

  @Put(':id/status')
  @HttpCode(204)
  setStatus(@Param('id') id: string, @Body() dto: ReviewStatusDto) {
    return this.reviews.setStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.reviews.adminRemove(id);
  }
}
