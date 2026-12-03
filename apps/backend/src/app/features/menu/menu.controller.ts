import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateMenuItemDto, ReorderMenuDto, UpdateMenuItemDto } from './dto/menu-item.dto';
import { MenuService } from './menu.service';

/** Public: the header menu tree. */
@Controller('menu')
export class MenuController {
  constructor(private readonly menu: MenuService) {}

  @Get()
  tree() {
    return this.menu.tree();
  }
}

/** Admin: every menu item (flat), including hidden ones. */
@Controller('admin/menu')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminMenuController {
  constructor(private readonly menu: MenuService) {}

  @Get()
  listAll() {
    return this.menu.listAll();
  }

  @Post()
  create(@Body() dto: CreateMenuItemDto) {
    return this.menu.create(dto);
  }

  @Put('order')
  reorder(@Body() dto: ReorderMenuDto) {
    return this.menu.reorder(dto.parentId ?? null, dto.ids);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.menu.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.menu.remove(id);
  }
}
