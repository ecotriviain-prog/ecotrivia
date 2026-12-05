import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { ADMIN_MEDIA_KINDS, MediaKind } from '@ecotrivia/shared-utility';

export class UploadMediaDto {
  @IsIn(ADMIN_MEDIA_KINDS, { message: `kind must be one of: ${ADMIN_MEDIA_KINDS.join(', ')}` })
  kind: MediaKind;

  /** Optional photo credit as JSON text (multipart fields are strings): {"author","license","licenseUrl","sourceUrl"}. */
  @IsOptional() @IsString() @MaxLength(1500)
  credit?: string;
}
