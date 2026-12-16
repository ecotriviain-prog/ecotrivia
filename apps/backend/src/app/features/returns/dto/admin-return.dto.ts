import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { AdminReturnQuery, RETURN_ACTION_STATUS, RETURN_GROUPS, RETURN_LIMITS as L, ReturnAction, ReturnActionInput, ReturnGroup } from '@ecotrivia/shared-utility';

export class AdminReturnQueryDto implements AdminReturnQuery {
  @IsOptional() @IsIn(Object.keys(RETURN_GROUPS)) group?: ReturnGroup;
  @IsOptional() @IsString() @MaxLength(100) search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page?: number;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(100) pageSize?: number;
}

export class ReturnActionDto implements ReturnActionInput {
  @IsIn(Object.keys(RETURN_ACTION_STATUS)) action: ReturnAction;
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsString()
  @MaxLength(L.teamNoteMax)
  note?: string;
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || undefined : value))
  @IsString()
  @MaxLength(L.referenceMax)
  reference?: string;
}
