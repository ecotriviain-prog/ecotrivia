import { Body, Controller, Delete, Get, HttpCode, Param, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { MEDIA_MAX_BYTES } from '@ecotrivia/shared-utility';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { TryLimiter } from '../coupons/try-limiter';
import { MediaService, UploadedImage } from '../media/media.service';
import { ReturnDto } from './dto/return.dto';
import { ReturnsService } from './returns.service';

/** The signed-in shopper's returns: what can be returned on an order, asking, withdrawing, photos. */
@Controller()
@UseGuards(AuthGuard)
export class ReturnsController {
  /** 30 photos an hour per customer. */
  private readonly photoLimiter = new TryLimiter(30, 60 * 60_000);
  /** 10 requests an hour per customer. */
  private readonly requestLimiter = new TryLimiter(10, 60 * 60_000);

  constructor(
    private readonly returns: ReturnsService,
    private readonly media: MediaService,
  ) {}

  @Get('orders/:orderId/returns')
  forOrder(@Param('orderId') orderId: string, @CurrentUser() user: AuthUser) {
    return this.returns.forOrder(orderId, user.sub);
  }

  @Post('orders/:orderId/returns')
  create(@Param('orderId') orderId: string, @Body() dto: ReturnDto, @CurrentUser() user: AuthUser) {
    this.requestLimiter.take(user.sub);
    return this.returns.create(orderId, user.sub, dto);
  }

  @Post('returns/:id/withdraw')
  withdraw(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.returns.withdraw(id, user.sub);
  }

  /** Multipart field "file". */
  @Post('returns/photos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MEDIA_MAX_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: UploadedImage | undefined, @CurrentUser() user: AuthUser) {
    await this.returns.assertMayUpload(user.sub);
    this.photoLimiter.take(user.sub);
    return this.media.upload(file, 'return', user.sub);
  }

  @Delete('returns/photos/:id')
  @HttpCode(204)
  discardPhoto(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.returns.discardPhoto(user.sub, id);
  }
}
