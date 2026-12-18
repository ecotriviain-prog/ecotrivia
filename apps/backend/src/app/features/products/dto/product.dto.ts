import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsObject,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  IsHexColor,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import {
  AdminProductQuery,
  PRODUCT_FAQ_MAX,
  PRODUCT_LIMITS as L,
  PRODUCT_OPTION_LIMITS as OL,
  ProductOption,
  ProductOptionValue,
  PRODUCT_SEARCH_TITLE_MAX,
  PRODUCT_TAGLINE_MAX_LENGTH,
  PRODUCT_TYPES,
  ProductAttributes,
  ProductFaq,
  ProductStoryBlock,
  ProductType,
  ProductBadge,
  ProductHighlight,
  ProductInput,
  ProductStatus,
  ProductVariantInput,
  BundleItemInput,
  CompanionInput,
  BULK_LIMITS as BL,
  BulkPricing,
  BulkTier,
} from '@ecotrivia/shared-utility';

const STATUSES: ProductStatus[] = ['DRAFT', 'ACTIVE', 'ARCHIVED'];
const BADGES: ProductBadge[] = ['BESTSELLER', 'NEW'];

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() || null : value;

export class ProductOptionValueDto implements ProductOptionValue {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(OL.valueMax) name: string;
  @IsOptional() @IsHexColor() color?: string;
}

export class ProductOptionDto implements ProductOption {
  @Transform(trim) @IsString() @MinLength(1, { message: 'Give every option a name' }) @MaxLength(OL.nameMax) name: string;
  @IsBoolean() swatches: boolean;
  @IsArray() @ArrayMinSize(1) @ArrayMaxSize(OL.maxValues) @ValidateNested({ each: true }) @Type(() => ProductOptionValueDto)
  values: ProductOptionValueDto[];
}

export class ProductVariantDto implements ProductVariantInput {
  @IsOptional() @IsUUID('4') id?: string;

  /** One value per option; checked against the options in the service. */
  @IsArray() @ArrayMaxSize(OL.maxOptions)
  @Transform(({ value }) => (Array.isArray(value) ? value.map((v) => (typeof v === 'string' ? v.trim() : v)) : value))
  @IsString({ each: true }) @MaxLength(OL.valueMax, { each: true })
  options: string[];

  @IsOptional() @ValidateIf((_, v) => v !== null) @IsUUID('4') imageId?: string | null;

  @IsOptional()
  @Transform(emptyToNull)
  @ValidateIf((_, v) => v !== null)
  @Matches(/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/, { message: 'SKU: letters, numbers, dot, dash or underscore (max 48)' })
  sku?: string | null;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(1, { message: 'Price must be at least ₹1' }) @Max(10_000_000)
  price: number;

  @IsOptional() @ValidateIf((_, v) => v !== null) @IsNumber({ maxDecimalPlaces: 2 }) @Max(10_000_000)
  compareAtPrice?: number | null;

  @IsInt() @Min(0) @Max(1_000_000)
  stock: number;
}

export class CompanionDto implements CompanionInput {
  @IsUUID('4') productId: string;
  @ValidateIf((_, v) => v !== null) @IsUUID('4') variantId: string | null;
}

export class BundleItemDto implements BundleItemInput {
  @IsUUID('4') productId: string;
  @ValidateIf((_, v) => v !== null) @IsUUID('4') variantId: string | null;
  @IsInt() @Min(1) @Max(L.maxBundleQuantity) quantity: number;
}

export class ProductPhotoDto {
  @IsUUID('4') imageId: string;

  @Transform(trim) @IsString()
  @MinLength(L.altMin, { message: 'Describe each photo in a few words (at least 3 characters)' })
  @MaxLength(L.altMax)
  alt: string;
}

export class ProductHighlightDto implements ProductHighlight {
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(L.highlightLabelMax) label: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(L.highlightValueMax) value: string;
}

export class ProductFaqDto implements ProductFaq {
  @Transform(trim) @IsString() @MinLength(3) @MaxLength(200) question: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(1000) answer: string;
}

export class ProductStoryBlockDto implements ProductStoryBlock {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(L.storyHeadingMax) heading: string;
  @Transform(trim) @IsString() @MinLength(1) @MaxLength(L.storyTextMax) text: string;
}

export class BulkTierDto implements BulkTier {
  @IsInt() @Min(1) @Max(BL.maxQuantity) min: number;
  @ValidateIf((_, v) => v !== null) @IsInt() @Min(1) @Max(BL.maxQuantity) max: number | null;
  @IsInt() @Min(0) @Max(BL.maxPercentOff) percentOff: number;
}

/** Order of bands and the open-ended last band are checked in the service (cleanBulkPricing). */
export class BulkPricingDto implements BulkPricing {
  @IsArray() @ArrayMinSize(1, { message: 'Add at least one quantity band' }) @ArrayMaxSize(BL.maxTiers)
  @ValidateNested({ each: true }) @Type(() => BulkTierDto)
  tiers: BulkTierDto[];

  @IsArray() @ArrayMaxSize(BL.maxPerks) @IsString({ each: true }) @MaxLength(BL.perkMax, { each: true })
  perks: string[];
}

export class SaveProductDto implements ProductInput {
  @Transform(trim) @IsString() @MinLength(2) @MaxLength(L.nameMax)
  name: string;

  @IsIn(PRODUCT_TYPES) type: ProductType;

  @Transform(emptyToNull) @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(PRODUCT_TAGLINE_MAX_LENGTH)
  tagline: string | null;

  /** Checked field by field against the type's spec in the service. */
  @IsObject() attributes: ProductAttributes;

  @IsArray() @ArrayMaxSize(PRODUCT_FAQ_MAX) @ValidateNested({ each: true }) @Type(() => ProductFaqDto)
  faqs: ProductFaqDto[];

  @IsOptional() @IsArray() @ArrayMaxSize(L.maxStoryBlocks) @ValidateNested({ each: true }) @Type(() => ProductStoryBlockDto)
  story?: ProductStoryBlockDto[];

  @IsOptional() @ValidateIf((_, v) => v !== null) @ValidateNested() @Type(() => BulkPricingDto)
  bulkPricing?: BulkPricingDto | null;

  @IsOptional()
  @Transform(trim)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'Slug: lowercase letters, numbers and single dashes' })
  @MaxLength(140)
  slug?: string;

  @Transform(trim) @IsString() @MaxLength(L.descriptionMax)
  description: string;

  @IsIn(STATUSES) status: ProductStatus;

  @ValidateIf((_, v) => v !== null) @IsIn(BADGES)
  badge: ProductBadge | null;

  @IsUUID('4') categoryId: string;

  /** "Also show in": other categories that list it too. */
  @IsOptional() @IsArray() @ArrayMaxSize(10) @IsUUID('4', { each: true })
  extraCategoryIds?: string[];

  @IsArray() @ArrayMaxSize(OL.maxOptions) @ValidateNested({ each: true }) @Type(() => ProductOptionDto)
  options: ProductOptionDto[];

  @IsArray()
  @ArrayMinSize(1, { message: 'Add at least one price' })
  @ArrayMaxSize(L.maxVariants)
  @ValidateNested({ each: true })
  @Type(() => ProductVariantDto)
  variants: ProductVariantDto[];

  @IsArray() @ArrayMaxSize(L.maxImages) @ValidateNested({ each: true }) @Type(() => ProductPhotoDto)
  photos: ProductPhotoDto[];

  @IsArray() @ArrayMaxSize(L.maxHighlights) @ValidateNested({ each: true }) @Type(() => ProductHighlightDto)
  highlights: ProductHighlightDto[];

  @IsArray() @ArrayMaxSize(L.maxBundleItems) @ValidateNested({ each: true }) @Type(() => BundleItemDto)
  bundleItems: BundleItemDto[];

  @IsOptional() @IsArray() @ArrayMaxSize(L.maxCompanions) @ValidateNested({ each: true }) @Type(() => CompanionDto)
  companions?: CompanionDto[];

  @IsArray() @ArrayMaxSize(L.maxTags)
  @Transform(({ value }) =>
    Array.isArray(value) ? [...new Set(value.map((t) => String(t).trim().toLowerCase()).filter(Boolean))] : value,
  )
  @IsString({ each: true }) @MaxLength(40, { each: true })
  tags: string[];

  @IsBoolean() isFeatured: boolean;

  @IsOptional() @ValidateIf((_, v) => v !== null) @IsUUID('4') sizeGuideId?: string | null;

  /** Hand-written Google title ("" = made from the name; left out = unchanged). */
  @IsOptional() @Transform(trim) @IsString() @MaxLength(PRODUCT_SEARCH_TITLE_MAX)
  searchTitle?: string;
}

export class ProductStatusDto {
  @IsIn(STATUSES) status: ProductStatus;
}

export class AdminProductQueryDto implements AdminProductQuery {
  @IsOptional() @IsString() @MaxLength(100) search?: string;
  @IsOptional() @IsUUID('4') categoryId?: string;
  @IsOptional() @IsIn(STATUSES) status?: ProductStatus;
  @IsOptional() @Transform(({ obj }) => [true, 'true', '1'].includes(obj.lowStock)) @IsBoolean() lowStock?: boolean;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
}
