import { Body, Controller, Delete, Get, HttpCode, Ip, Param, Post, Put, Query, UseGuards } from '@nestjs/common';
import { Roles } from '../../common/decorators/roles.decorator';
import { AuthGuard } from '../../common/guards/auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { TryLimiter } from '../coupons/try-limiter';
import { AdminEnquiryQueryDto, SaveEnquiryDto, UpdateEnquiryDto } from './dto/enquiry.dto';
import { EnquiriesService } from './enquiries.service';

/** Anyone can ask for a bulk quote or a call-back from a corporate gift page. */
@Controller('enquiries')
export class EnquiriesController {
  /** 5 enquiries an hour per address: plenty for a real buyer, a wall for a spam script. */
  private readonly limiter = new TryLimiter(5, 60 * 60_000);

  constructor(private readonly enquiries: EnquiriesService) {}

  @Post()
  create(@Body() dto: SaveEnquiryDto, @Ip() ip: string) {
    this.limiter.take(ip);
    return this.enquiries.create(dto);
  }
}

/** Admin: every enquiry, newest first; mark contacted or closed, keep notes, delete. */
@Controller('admin/enquiries')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminEnquiriesController {
  constructor(private readonly enquiries: EnquiriesService) {}

  @Get()
  list(@Query() q: AdminEnquiryQueryDto) {
    return this.enquiries.list(q);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateEnquiryDto) {
    return this.enquiries.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.enquiries.remove(id);
  }
}
