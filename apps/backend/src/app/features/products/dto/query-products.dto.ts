import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import { PRODUCT_SLUGS_MAX, ProductQuery, ProductSort } from '@ecotrivia/shared-utility';

const SORTS: ProductSort[] = ['newest', 'price-asc', 'price-desc'];

export class QueryProductsDto implements ProductQuery {
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() search?: string;
  @IsOptional() @Transform(({ obj }) => [true, 'true', '1'].includes(obj.sale)) @IsBoolean() sale?: boolean;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) minPrice?: number;
  @IsOptional() @Type(() => Number) @IsNumber() @Min(0) maxPrice?: number;
  @IsOptional() @IsIn(SORTS) sort?: ProductSort;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
  /** Comma-separated: ?slugs=peace-lily,jade-mini */
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.split(',').map((x) => x.trim()).filter(Boolean) : value))
  @IsArray() @ArrayMaxSize(PRODUCT_SLUGS_MAX) @IsString({ each: true }) @Matches(/^[a-z0-9-]{1,120}$/, { each: true })
  slugs?: string[];
}
