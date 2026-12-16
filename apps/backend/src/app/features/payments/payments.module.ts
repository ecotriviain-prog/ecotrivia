import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { RazorpayClient } from './razorpay.client';

/** Online payments (Razorpay). Orders only asks it whether paying online is available. */
@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, RazorpayClient],
  exports: [PaymentsService],
})
export class PaymentsModule {}
