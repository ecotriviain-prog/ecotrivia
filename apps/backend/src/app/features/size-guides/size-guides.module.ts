import { Module } from '@nestjs/common';
import { AdminSizeGuidesController } from './size-guides.controller';
import { SizeGuidesService } from './size-guides.service';

@Module({
  controllers: [AdminSizeGuidesController],
  providers: [SizeGuidesService],
  exports: [SizeGuidesService],
})
export class SizeGuidesModule {}
