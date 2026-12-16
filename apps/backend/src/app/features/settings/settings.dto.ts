import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { DeliveryCharges, DeliveryPlan, DeliveryZone, SETTINGS_LIMITS, StoreSettingsInput, SupportContact } from '@ecotrivia/shared-utility';

// Shapes only; ranges and cross-field rules come from settingsProblems() in shared-utility.

class DaysDto {
  @IsInt() minDays: number;
  @IsInt() maxDays: number;
}

class DeliveryZoneDto extends DaysDto implements DeliveryZone {
  @IsString() @MaxLength(SETTINGS_LIMITS.zoneLabelMax) label: string;
  @IsArray() @ArrayMaxSize(SETTINGS_LIMITS.prefixesMax) @IsString({ each: true }) prefixes: string[];
}

class DeliveryPlanDto implements DeliveryPlan {
  @IsInt() dispatchDays: number;
  @IsInt() cutoffHour: number;
  @IsArray() @ArrayMaxSize(7) @IsInt({ each: true }) shipDays: number[];
  @IsArray() @ArrayMaxSize(SETTINGS_LIMITS.zonesMax) @ValidateNested({ each: true }) @Type(() => DeliveryZoneDto) zones: DeliveryZoneDto[];
  @ValidateNested() @Type(() => DaysDto) rest: DaysDto;
}

class DeliveryChargesDto implements DeliveryCharges {
  @IsNumber({ maxDecimalPlaces: 2 }) fee: number;
  @IsOptional() @IsNumber({ maxDecimalPlaces: 2 }) freeOver?: number;
}

class SupportContactDto implements SupportContact {
  @IsOptional() @IsString() @MaxLength(30) whatsapp?: string;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(200) email?: string;
  @IsOptional() @IsString() @MaxLength(200) hours?: string;
}

export class StoreSettingsDto implements StoreSettingsInput {
  @IsBoolean() giftNotes: boolean;
  @ValidateNested() @Type(() => DeliveryChargesDto) delivery: DeliveryChargesDto;
  @IsBoolean() estimateOn: boolean;
  @ValidateNested() @Type(() => DeliveryPlanDto) plan: DeliveryPlanDto;
  @ValidateIf((_, v) => v !== null) @IsInt() returnsDays: number | null;
  @ValidateIf((_, v) => v !== null) @IsInt() guaranteeDays: number | null;
  @IsInt() returnFee: number;
  @ValidateNested() @Type(() => SupportContactDto) support: SupportContactDto;
}
