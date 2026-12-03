import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { CreateHeroSlideDto, ReorderHeroSlidesDto, UpdateHeroSlideDto } from './dto/hero-slide.dto';
import { HeroSlidesService } from './hero-slides.service';

/** Public: banners the home page shows right now. */
@Controller('hero-slides')
export class HeroSlidesController {
  constructor(private readonly slides: HeroSlidesService) {}

  @Get()
  listLive() {
    return this.slides.listLive();
  }
}

/** Admin: every slide, including off / scheduled / expired. */
@Controller('admin/hero-slides')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminHeroSlidesController {
  constructor(private readonly slides: HeroSlidesService) {}

  @Get()
  listAll() {
    return this.slides.listAll();
  }

  @Post()
  create(@Body() dto: CreateHeroSlideDto) {
    return this.slides.create(dto);
  }

  // Declared before ':id' so "order" is not read as an id.
  @Put('order')
  reorder(@Body() dto: ReorderHeroSlidesDto) {
    return this.slides.reorder(dto.ids);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateHeroSlideDto) {
    return this.slides.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.slides.remove(id);
  }
}
