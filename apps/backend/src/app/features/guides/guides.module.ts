import { Module } from '@nestjs/common';
import { CategoriesModule } from '../categories/categories.module';
import { MediaModule } from '../media/media.module';
import { ProductsModule } from '../products/products.module';
import { AdminGuidesController, GuidesController } from './guides.controller';
import { GuidesService } from './guides.service';

@Module({
  imports: [MediaModule, ProductsModule, CategoriesModule],
  controllers: [GuidesController, AdminGuidesController],
  providers: [GuidesService],
  exports: [GuidesService],
})
export class GuidesModule {}
