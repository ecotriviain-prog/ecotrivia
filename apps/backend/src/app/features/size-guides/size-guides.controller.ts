import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { SizeGuideDto } from './size-guide.dto';
import { SizeGuidesService } from './size-guides.service';

/** Admin: shared size charts. Shoppers get a product's chart with the product. */
@Controller('admin/size-guides')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminSizeGuidesController {
  constructor(private readonly guides: SizeGuidesService) {}

  @Get()
  list() {
    return this.guides.list();
  }

  @Post()
  create(@Body() dto: SizeGuideDto) {
    return this.guides.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: SizeGuideDto) {
    return this.guides.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.guides.remove(id);
  }
}
