import { PartialType } from '@nestjs/mapped-types';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  CATEGORY_ABOUT_MAX_LENGTH,
  CATEGORY_SEARCH_PHRASE_MAX,
  CATEGORY_FAQ_MAX,
  CategoryInput,
  PRODUCT_TYPES,
  ProductType,
} from '@ecotrivia/shared-utility';
import { ProductFaqDto } from '../../products/dto/product.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' && value.trim() === '' ? null : value;

export class CreateCategoryDto implements CategoryInput {
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name: string;

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { message: 'slug may use a-z, 0-9 and single hyphens' })
  @MaxLength(60)
  slug?: string;

  @Transform(trim)
  @IsString()
  @MaxLength(300)
  description: string;

  @Transform(trim)
  @IsString()
  @MinLength(1)
  @MaxLength(8)
  icon: string;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsUUID()
  parentId?: string | null;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  /** An uploaded square ("tile") photo; null removes the category's own photo. */
  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsUUID()
  imageId?: string | null;

  /** null = same as the parent category. */
  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsIn(PRODUCT_TYPES)
  productType?: ProductType | null;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(CATEGORY_ABOUT_MAX_LENGTH)
  about?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(CATEGORY_FAQ_MAX)
  @ValidateNested({ each: true })
  @Type(() => ProductFaqDto)
  faqs?: ProductFaqDto[];

  /** Search words for its collection's and products' Google titles; "" = none. */
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(CATEGORY_SEARCH_PHRASE_MAX)
  searchPhrase?: string;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}

export class ReorderCategoriesDto {
  /** Whose children are being ordered; null = top-level categories. */
  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @IsUUID()
  parentId?: string | null;

  @IsArray()
  @ArrayUnique()
  @IsUUID('all', { each: true })
  ids: string[];
}
