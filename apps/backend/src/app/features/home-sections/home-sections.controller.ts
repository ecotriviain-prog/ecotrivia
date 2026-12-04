import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { HomeSectionActiveDto, HomeSectionDto, LiveSectionsQueryDto, ReorderHomeSectionsDto } from './home-section.dto';
import { HomeSectionsService } from './home-sections.service';

/** Public: one page's sections in order (?page=PLANT for plant product pages; default the home page). */
@Controller('home-sections')
export class HomeSectionsController {
  constructor(private readonly sections: HomeSectionsService) {}

  @Get()
  listLive(@Query() query: LiveSectionsQueryDto) {
    return this.sections.listLive(query.page ?? 'HOME');
  }
}

/** Admin: every section, on or off. */
@Controller('admin/home-sections')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminHomeSectionsController {
  constructor(private readonly sections: HomeSectionsService) {}

  @Get()
  list() {
    return this.sections.list();
  }

  @Post()
  create(@Body() dto: HomeSectionDto) {
    return this.sections.create(dto);
  }

  // Declared before ':id' so "order" is not read as an id.
  @Put('order')
  reorder(@Body() dto: ReorderHomeSectionsDto) {
    return this.sections.reorder(dto.page, dto.ids);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: HomeSectionDto) {
    return this.sections.update(id, dto);
  }

  @Patch(':id/active')
  setActive(@Param('id') id: string, @Body() dto: HomeSectionActiveDto) {
    return this.sections.setActive(id, dto.isActive);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.sections.remove(id);
  }
}
