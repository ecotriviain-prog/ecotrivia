import { IsIn } from 'class-validator';
import { ADMIN_MEDIA_KINDS, MediaKind } from '@ecotrivia/shared-utility';

export class UploadMediaDto {
  @IsIn(ADMIN_MEDIA_KINDS, { message: `kind must be one of: ${ADMIN_MEDIA_KINDS.join(', ')}` })
  kind: MediaKind;
}
