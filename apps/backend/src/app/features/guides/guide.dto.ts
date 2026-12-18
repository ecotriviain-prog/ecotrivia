import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { GUIDE_LIMITS as L, GuideInput } from '@ecotrivia/shared-utility';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = ({ value }: { value: unknown }) => (typeof value === 'string' && value.trim() === '' ? null : value);

/** Create and update send the whole guide. */
export class GuideDto implements GuideInput {
  @Transform(trim) @IsString() @MinLength(L.titleMin) @MaxLength(L.titleMax)
  title: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @ValidateIf((_, v) => v !== '')
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug may use a-z, 0-9 and single hyphens' })
  @MaxLength(80)
  slug?: string;

  @Transform(trim) @IsString() @MinLength(L.summaryMin) @MaxLength(L.summaryMax)
  summary: string;

  @Transform(trim) @IsString() @MinLength(L.bodyMin) @MaxLength(L.bodyMax)
  body: string;

  @Transform(emptyToNull) @ValidateIf((_, v) => v !== null) @IsUUID()
  coverId: string | null;

  @Transform(emptyToNull) @ValidateIf((_, v) => v !== null) @IsUUID()
  categoryId: string | null;

  @IsArray() @ArrayUnique() @ArrayMaxSize(L.maxProducts) @IsUUID('all', { each: true })
  productIds: string[];

  @IsBoolean()
  isPublished: boolean;
}
