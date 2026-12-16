import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { AdminReturnsService } from './admin-returns.service';
import { AdminReturnQueryDto, ReturnActionDto } from './dto/admin-return.dto';

/** Admin: return requests; approve, reject, received, replacement sent. */
@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminReturnsController {
  constructor(private readonly returns: AdminReturnsService) {}

  @Get('returns')
  list(@Query() query: AdminReturnQueryDto) {
    return this.returns.list(query);
  }

  @Get('orders/:orderId/returns')
  forOrder(@Param('orderId') orderId: string) {
    return this.returns.forOrder(orderId);
  }

  @Patch('returns/:id/status')
  act(@Param('id') id: string, @Body() dto: ReturnActionDto, @CurrentUser() user: AuthUser) {
    return this.returns.act(id, dto, user.email);
  }
}
