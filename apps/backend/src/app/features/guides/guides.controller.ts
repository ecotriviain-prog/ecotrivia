import { Body, Controller, Delete, Get, HttpCode, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { GuideDto } from './guide.dto';
import { GuidesService } from './guides.service';

/** Public: published plant care guides. */
@Controller('guides')
export class GuidesController {
  constructor(private readonly guides: GuidesService) {}

  @Get()
  list() {
    return this.guides.list();
  }

  /** Guides for a product's page (?product=<slug>) or a collection's (?category=<slug>). */
  @Get('related')
  related(@Query('product') product?: string, @Query('category') category?: string) {
    const slug = (v?: string) => (typeof v === 'string' && /^[a-z0-9-]{1,120}$/.test(v) ? v : undefined);
    return this.guides.related({ product: slug(product), category: slug(category) });
  }

  @Get(':slug')
  findOne(@Param('slug') slug: string) {
    return this.guides.findBySlug(slug);
  }
}

/** Admin: every guide, drafts included. */
@Controller('admin/guides')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminGuidesController {
  constructor(private readonly guides: GuidesService) {}

  @Get()
  list() {
    return this.guides.listAll();
  }

  @Post()
  create(@Body() dto: GuideDto) {
    return this.guides.create(dto);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: GuideDto) {
    return this.guides.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.guides.remove(id);
  }
}
