import { Body, Controller, Delete, Get, HttpCode, Ip, Param, Post, Put, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CartService } from '../cart/cart.service';
import { CouponsService } from './coupons.service';
import { ApplyCouponDto, CouponDto } from './dto/coupon.dto';
import { TryLimiter } from './try-limiter';

/** Shoppers: check a code against their cart (limited tries, so codes can't be guessed). */
@Controller('coupons')
export class CouponsController {
  private readonly limiter = new TryLimiter(10, 60_000);

  constructor(
    private readonly coupons: CouponsService,
    private readonly cart: CartService,
  ) {}

  /** Codes the admin chose to list on product pages. */
  @Get('offers')
  offers() {
    return this.coupons.offers();
  }

  @Post('apply')
  @HttpCode(200)
  async apply(@Body() dto: ApplyCouponDto, @Ip() ip: string) {
    this.limiter.take(ip);
    const cart = await this.cart.get(dto.cartId);
    const { id: _id, ...applied } = await this.coupons.resolve(dto.code, cart.subtotal);
    return applied;
  }
}

/** Admin: create and manage codes. */
@Controller('admin/coupons')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminCouponsController {
  constructor(private readonly coupons: CouponsService) {}

  @Get()
  list() {
    return this.coupons.list();
  }

  @Post()
  create(@Body() dto: CouponDto) {
    return this.coupons.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: CouponDto) {
    return this.coupons.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.coupons.remove(id);
  }
}
