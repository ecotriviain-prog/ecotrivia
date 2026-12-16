import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { CancelOrderInput, ORDER_CANCEL_DETAILS_MAX, ORDER_CANCEL_REASONS, OrderCancelReason } from '@ecotrivia/shared-utility';

const REASONS = ORDER_CANCEL_REASONS.map((r) => r.id);

export class CancelOrderDto implements CancelOrderInput {
  @IsIn(REASONS, { message: 'Please choose a reason' }) reason: OrderCancelReason;
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsString()
  @MaxLength(ORDER_CANCEL_DETAILS_MAX)
  details?: string;
}
