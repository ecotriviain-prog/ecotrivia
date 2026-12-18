import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { AdminHeroSlidesController, HeroSlidesController } from './hero-slides.controller';
import { HeroSlidesService } from './hero-slides.service';

@Module({
  imports: [MediaModule],
  controllers: [HeroSlidesController, AdminHeroSlidesController],
  providers: [HeroSlidesService],
  exports: [HeroSlidesService],
})
export class HeroSlidesModule {}
