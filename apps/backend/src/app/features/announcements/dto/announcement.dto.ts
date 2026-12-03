import { PartialType } from '@nestjs/mapped-types';
import { Transform } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ANNOUNCEMENT_MAX_LENGTH, AnnouncementInput } from '@ecotrivia/shared-utility';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
/** Empty string from a cleared form field → null (clear the column). */
const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : typeof value === 'string' ? value.trim() : value;

export class CreateAnnouncementDto implements AnnouncementInput {
  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(ANNOUNCEMENT_MAX_LENGTH)
  message: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsString()
  @MaxLength(8)
  emoji?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @Matches(/^(\/[^\s]*|https:\/\/[^\s]+)$/, { message: 'linkUrl must be a path starting with / or an https:// URL' })
  @MaxLength(500)
  linkUrl?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsDateString()
  startsAt?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsDateString()
  endsAt?: string | null;
}

export class UpdateAnnouncementDto extends PartialType(CreateAnnouncementDto) {}

export class ReorderAnnouncementsDto {
  /** Every announcement id, in the new display order. */
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  ids: string[];
}
