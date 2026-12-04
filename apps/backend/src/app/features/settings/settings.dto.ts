import { IsBoolean } from 'class-validator';
import { StoreSettings } from '@ecotrivia/shared-utility';

export class StoreSettingsDto implements StoreSettings {
  @IsBoolean() giftNotes: boolean;
}
