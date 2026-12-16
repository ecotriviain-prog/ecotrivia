import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { AdminOrderQuery, ORDER_LIMITS as L, OrderStatus, OrderStatusInput } from '@ecotrivia/shared-utility';

const STATUSES: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
const trimOrUndefined = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value);

export class AdminOrderQueryDto implements AdminOrderQuery {
  @IsOptional() @IsString() @MaxLength(100) search?: string;
  @IsOptional() @IsIn(STATUSES) status?: OrderStatus;
  @IsOptional() @IsIn(['attention']) refund?: 'attention';
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
}

export class OrderStatusDto implements OrderStatusInput {
  @IsIn(STATUSES) status: OrderStatus;
  @IsOptional() @Transform(trimOrUndefined) @IsString() @MaxLength(L.noteMax) note?: string;
  @IsOptional() @Transform(trimOrUndefined) @IsString() @MaxLength(L.courierMax) courier?: string;
  @IsOptional() @Transform(trimOrUndefined) @IsString() @MaxLength(L.trackingMax) trackingNumber?: string;
}

export class OrderNoteDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value)) @IsString() @MaxLength(L.noteMax) note: string;
}
