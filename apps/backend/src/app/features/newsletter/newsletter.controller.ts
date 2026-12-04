import { Body, Controller, Delete, Get, Header, HttpCode, Ip, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TryLimiter } from '../coupons/try-limiter';
import { AdminSubscriberQueryDto, SubscribeDto, SubscriberStatusDto } from './newsletter.dto';
import { NewsletterService } from './newsletter.service';

/** Anyone can join the newsletter; the answer is the same whether or not the email was on the list. */
@Controller('newsletter')
export class NewsletterController {
  /** 5 sign-ups an hour per address. */
  private readonly limiter = new TryLimiter(5, 60 * 60_000);

  constructor(private readonly newsletter: NewsletterService) {}

  @Post()
  @HttpCode(204)
  subscribe(@Body() dto: SubscribeDto, @Ip() ip: string) {
    this.limiter.take(ip);
    return this.newsletter.subscribe(dto);
  }
}

/** Admin: the list, a CSV download, unsubscribe or delete someone. */
@Controller('admin/subscribers')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminNewsletterController {
  constructor(private readonly newsletter: NewsletterService) {}

  @Get()
  list(@Query() q: AdminSubscriberQueryDto) {
    return this.newsletter.list(q);
  }

  @Get('export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="newsletter-subscribers.csv"')
  export(@Query() q: AdminSubscriberQueryDto) {
    return this.newsletter.csv(q);
  }

  @Put(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: SubscriberStatusDto) {
    return this.newsletter.setStatus(id, dto.status);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.newsletter.remove(id);
  }
}
