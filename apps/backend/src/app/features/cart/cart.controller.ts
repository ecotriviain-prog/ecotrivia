import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Post()
  create() {
    return this.cart.create();
  }

  @Get(':cartId')
  get(@Param('cartId') cartId: string) {
    return this.cart.get(cartId);
  }

  @Post(':cartId/items')
  addItem(@Param('cartId') cartId: string, @Body() dto: AddCartItemDto) {
    return this.cart.addItem(cartId, dto.variantId, dto.quantity);
  }

  @Patch(':cartId/items/:variantId')
  updateItem(
    @Param('cartId') cartId: string,
    @Param('variantId') variantId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cart.updateItem(cartId, variantId, dto.quantity);
  }

  @Delete(':cartId/items/:variantId')
  removeItem(@Param('cartId') cartId: string, @Param('variantId') variantId: string) {
    return this.cart.removeItem(cartId, variantId);
  }
}
