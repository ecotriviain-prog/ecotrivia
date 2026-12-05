import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { PRODUCT_FILTERS_MAX, PRODUCT_SLUGS_MAX, PRODUCT_SORTS, ProductQuery, ProductSort } from '@ecotrivia/shared-utility';

const flag = (key: string) => ({ obj }: { obj: Record<string, unknown> }) => [true, 'true', '1'].includes(obj[key] as string);
/** ?filter=light:Low light&filter=careLevel:Easy (one value arrives as a string). */
const list = ({ value }: { value: unknown }) => (typeof value === 'string' ? [value] : value);

/** Collection scope + choices: shared by the product list and its filter counts. */
export class ProductFiltersDto implements Omit<ProductQuery, 'sort' | 'page' | 'pageSize' | 'slugs'> {
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() @MaxLength(100) search?: string;
  @IsOptional() @Transform(flag('sale')) @IsBoolean() sale?: boolean;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) minPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) maxPrice?: number;
  @IsOptional() @Transform(flag('inStock')) @IsBoolean() inStock?: boolean;
  @IsOptional() @Transform(list) @IsArray() @ArrayMaxSize(PRODUCT_FILTERS_MAX)
  @Matches(/^[A-Za-z][A-Za-z0-9]{0,40}:.{1,120}$/, { each: true, message: 'Each filter is "detail:value"' })
  filters?: string[];
}

export class QueryProductsDto extends ProductFiltersDto implements ProductQuery {
  @IsOptional() @IsIn(PRODUCT_SORTS) sort?: ProductSort;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
  /** Comma-separated: ?slugs=peace-lily,jade-mini */
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',').map((x) => x.trim()).filter(Boolean) : value))
  @IsArray() @ArrayMaxSize(PRODUCT_SLUGS_MAX) @IsString({ each: true }) @Matches(/^[a-z0-9-]{1,120}$/, { each: true })
  slugs?: string[];
}
