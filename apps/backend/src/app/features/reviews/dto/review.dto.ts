import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, MinLength, ValidateIf,
} from 'class-validator';
import { REVIEW_LIMITS as L, REVIEW_SORTS, ReviewInput, ReviewSort, ReviewStatus } from '@ecotrivia/shared-utility';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || null : value);
const STATUSES: ReviewStatus[] = ['PUBLISHED', 'HIDDEN'];

export class SaveReviewDto implements ReviewInput {
  @Type(() => Number) @IsInt() @Min(1) @Max(5) rating: number;

  @IsOptional() @Transform(emptyToNull) @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(L.titleMax)
  title?: string | null;

  @Transform(trim) @IsString()
  @MinLength(L.bodyMin, { message: `Write at least ${L.bodyMin} characters` })
  @MaxLength(L.bodyMax, { message: `Keep it under ${L.bodyMax} characters` })
  body: string;

  @IsArray() @ArrayMaxSize(L.maxPhotos, { message: `Add at most ${L.maxPhotos} photos` }) @IsUUID('all', { each: true })
  photoIds: string[];
}

export class ReviewQueryDto {
  @IsOptional() @IsIn(REVIEW_SORTS) sort?: ReviewSort;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(1000) page?: number;
}

export class AdminReviewQueryDto {
  @IsOptional() @IsIn(STATUSES) status?: ReviewStatus;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(100) search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(1000) page?: number;
}

export class ReviewStatusDto {
  @IsIn(STATUSES) status: ReviewStatus;
}
