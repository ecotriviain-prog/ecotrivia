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
import { HERO_ALT_MAX_LENGTH, HeroSlideInput } from '@ecotrivia/shared-utility';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
/** Empty string from a cleared form field → null (clear the column). */
const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : typeof value === 'string' ? value.trim() : value;

export class CreateHeroSlideDto implements HeroSlideInput {
  @Transform(trim)
  @IsString()
  @MinLength(3, { message: 'Describe the banner in a few words (at least 3 characters)' })
  @MaxLength(HERO_ALT_MAX_LENGTH)
  altText: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @Matches(/^(\/[^\s]*|https:\/\/[^\s]+)$/, { message: 'linkUrl must be a path starting with / or an https:// URL' })
  @MaxLength(500)
  linkUrl?: string | null;

  @IsUUID('4')
  desktopImageId: string;

  @IsUUID('4')
  mobileImageId: string;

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

export class UpdateHeroSlideDto extends PartialType(CreateHeroSlideDto) {}

export class ReorderHeroSlidesDto {
  /** Every slide id, in the new display order. */
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  ids: string[];
}
