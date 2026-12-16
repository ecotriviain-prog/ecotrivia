import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { RazorpayClient } from './razorpay.client';
import { RefundsService } from './refunds.service';

/** Online payments and refunds (Razorpay). */
@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, RefundsService, RazorpayClient],
  exports: [PaymentsService, RefundsService],
})
export class PaymentsModule {}
