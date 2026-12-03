import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Put, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { AnnouncementsService } from './announcements.service';
import { CreateAnnouncementDto, ReorderAnnouncementsDto, UpdateAnnouncementDto } from './dto/announcement.dto';

/** Public: what the storefront bar shows right now. */
@Controller('announcements')
export class AnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Get()
  listActive() {
    return this.announcements.listActive();
  }
}

/** Admin: full CRUD over every announcement, including off / scheduled / expired. */
@Controller('admin/announcements')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminAnnouncementsController {
  constructor(private readonly announcements: AnnouncementsService) {}

  @Get()
  listAll() {
    return this.announcements.listAll();
  }

  @Post()
  create(@Body() dto: CreateAnnouncementDto) {
    return this.announcements.create(dto);
  }

  // Declared before ':id' so "order" is not read as an id.
  @Put('order')
  reorder(@Body() dto: ReorderAnnouncementsDto) {
    return this.announcements.reorder(dto.ids);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAnnouncementDto) {
    return this.announcements.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.announcements.remove(id);
  }
}
