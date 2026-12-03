import { IsIn } from 'class-validator';
import { MEDIA_SPECS, MediaKind } from '@ecotrivia/shared-utility';

export class UploadMediaDto {
  @IsIn(Object.keys(MEDIA_SPECS), { message: `kind must be one of: ${Object.keys(MEDIA_SPECS).join(', ')}` })
  kind: MediaKind;
}
