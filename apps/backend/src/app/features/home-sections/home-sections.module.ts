import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { AdminHomeSectionsController, HomeSectionsController } from './home-sections.controller';
import { HomeSectionsService } from './home-sections.service';

@Module({
  imports: [MediaModule],
  controllers: [HomeSectionsController, AdminHomeSectionsController],
  providers: [HomeSectionsService],
  exports: [HomeSectionsService],
})
export class HomeSectionsModule {}
