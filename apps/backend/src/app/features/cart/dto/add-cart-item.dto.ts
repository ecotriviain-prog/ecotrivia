import { IsInt, IsString, Max, Min } from 'class-validator';
import { MAX_CART_ITEM_QUANTITY } from '@e-garden/shared-utility';

export class AddCartItemDto {
  @IsString() productId: string;
  @IsInt() @Min(1) @Max(MAX_CART_ITEM_QUANTITY) quantity: number;
}
