import { Module } from '@nestjs/common';
import { MediaModule } from '../media/media.module';
import { PaymentsModule } from '../payments/payments.module';
import { SettingsModule } from '../settings/settings.module';
import { AdminReturnsController } from './admin-returns.controller';
import { AdminReturnsService } from './admin-returns.service';
import { ReturnsController } from './returns.controller';
import { ReturnsService } from './returns.service';

/** Returns and "arrived damaged" reports after delivery. */
@Module({
  imports: [MediaModule, SettingsModule, PaymentsModule],
  controllers: [ReturnsController, AdminReturnsController],
  providers: [ReturnsService, AdminReturnsService],
  exports: [ReturnsService],
})
export class ReturnsModule {}
