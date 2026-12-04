import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { AdminReviewsController, ProductReviewsController, ReviewPhotosController } from './reviews.controller';
import { ReviewsService } from './reviews.service';

@Module({
  imports: [MediaModule],
  controllers: [ProductReviewsController, ReviewPhotosController, AdminReviewsController],
  providers: [ReviewsService],
  exports: [ReviewsService],
})
export class ReviewsModule {}
