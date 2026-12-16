import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { AdminOrdersService } from './admin-orders.service';
import { AdminOrderQueryDto, OrderNoteDto, OrderStatusDto } from './dto/admin-order.dto';

/** Admin: every order; move it along, cancel it, keep notes. */
@Controller('admin/orders')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminOrdersController {
  constructor(private readonly orders: AdminOrdersService) {}

  @Get()
  list(@Query() query: AdminOrderQueryDto) {
    return this.orders.list(query);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.orders.get(id);
  }

  @Patch(':id/status')
  setStatus(@Param('id') id: string, @Body() dto: OrderStatusDto, @CurrentUser() user: AuthUser) {
    return this.orders.setStatus(id, dto, user.email);
  }

  @Patch(':id/note')
  saveNote(@Param('id') id: string, @Body() dto: OrderNoteDto) {
    return this.orders.saveNote(id, dto.note);
  }

  /** Refund what a cancelled order still owes through Razorpay (retry of a failed refund). */
  @Post(':id/refund')
  refund(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.orders.refundNow(id, user.email);
  }
}
