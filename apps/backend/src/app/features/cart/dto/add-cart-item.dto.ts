import { IsInt, IsString, Max, Min } from 'class-validator';
import { MAX_CART_ITEM_QUANTITY } from '@ecotrivia/shared-utility';

export class AddCartItemDto {
  @IsString() productId: string;
  @IsInt() @Min(1) @Max(MAX_CART_ITEM_QUANTITY) quantity: number;
}
