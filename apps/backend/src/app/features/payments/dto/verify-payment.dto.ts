import { IsString, Matches, MaxLength } from 'class-validator';
import { RazorpayPaymentResult } from '@ecotrivia/shared-utility';

/** The payment window's success result, exactly as Razorpay names the fields. */
export class VerifyPaymentDto implements RazorpayPaymentResult {
  @Matches(/^order_[A-Za-z0-9]+$/) razorpay_order_id: string;
  @Matches(/^pay_[A-Za-z0-9]+$/) razorpay_payment_id: string;
  @IsString() @MaxLength(128) razorpay_signature: string;
}
