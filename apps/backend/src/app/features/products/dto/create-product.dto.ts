import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, IsString, IsUrl, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @IsString() @MinLength(2) name: string;
  @IsString() description: string;
  @IsNumber() @Min(0) price: number;
  @IsOptional() @IsNumber() @Min(0) compareAtPrice?: number;
  @IsString() categoryId: string;
  @IsOptional() @IsUrl() imageUrl?: string;
  @IsInt() @Min(0) stock: number;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsBoolean() isFeatured?: boolean;
}
