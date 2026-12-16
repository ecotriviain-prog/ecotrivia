import { Transform, Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { RETURN_LIMITS as L, RETURN_REASONS, ReturnInput, ReturnReason, ReturnResolution, UPI_ID_PATTERN } from '@ecotrivia/shared-utility';

class ReturnItemDto {
  @IsInt() @Min(1) lineNo: number;
  @IsInt() @Min(1) @Max(999) quantity: number;
}

export class ReturnDto implements ReturnInput {
  @IsIn(RETURN_REASONS.map((r) => r.id), { message: 'Please choose a reason' }) reason: ReturnReason;
  @IsIn(['REFUND', 'REPLACEMENT']) resolution: ReturnResolution;
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsString()
  @MaxLength(L.detailsMax)
  details?: string;
  @IsArray() @ArrayMinSize(1, { message: 'Choose at least one item' }) @ArrayMaxSize(100) @ValidateNested({ each: true }) @Type(() => ReturnItemDto)
  items: ReturnItemDto[];
  @IsArray() @ArrayMaxSize(L.photosMax, { message: `Up to ${L.photosMax} photos` }) @IsUUID('4', { each: true }) photoIds: string[];
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsString()
  @MaxLength(L.upiMax)
  @Matches(UPI_ID_PATTERN, { message: 'That doesn’t look like a UPI ID (it looks like name@bank)' })
  refundUpi?: string;
}
