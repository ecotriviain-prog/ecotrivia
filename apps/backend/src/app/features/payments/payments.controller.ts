import { Body, Controller, Get, Headers, HttpCode, Param, Post, RawBodyRequest, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { OptionalAuthGuard } from '../../common/guards/auth.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { VerifyPaymentDto } from './dto/verify-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  /** Storefront: is online payment available? */
  @Get('config')
  config() {
    return this.payments.config();
  }

  /** Opens payment for an order placed with UPI / card. */
  @Post('razorpay/orders/:orderId')
  @UseGuards(OptionalAuthGuard)
  start(@Param('orderId') orderId: string, @CurrentUser() user?: AuthUser) {
    return this.payments.start(orderId, user);
  }

  /** The payment window's success result. */
  @Post('razorpay/verify')
  @HttpCode(200)
  verify(@Body() dto: VerifyPaymentDto) {
    return this.payments.verify(dto);
  }

  /** Razorpay → us. Set up in the dashboard: Settings → Webhooks, URL https://<site>/api/payments/razorpay/webhook. */
  @Post('razorpay/webhook')
  @HttpCode(200)
  async webhook(@Req() req: RawBodyRequest<Request>, @Headers('x-razorpay-signature') signature?: string) {
    await this.payments.webhook(req.rawBody, signature);
    return { ok: true };
  }
}
