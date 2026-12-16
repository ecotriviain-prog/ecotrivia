import { Body, Controller, Get, Param, Patch, Put, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { NewsletterChoiceDto } from './dto/newsletter-choice.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
@UseGuards(AuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Patch('me')
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateUserDto) {
    return this.users.update(user.sub, dto);
  }

  @Get('me/summary')
  summary(@CurrentUser() user: AuthUser) {
    return this.users.summary(user.sub);
  }

  @Put('me/newsletter')
  setNewsletter(@CurrentUser() user: AuthUser, @Body() dto: NewsletterChoiceDto) {
    return this.users.setNewsletter(user.sub, dto.subscribed);
  }

  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.users.findAll();
  }

  @Get(':id')
  @Roles('ADMIN')
  findOne(@Param('id') id: string) {
    return this.users.findById(id);
  }
}
