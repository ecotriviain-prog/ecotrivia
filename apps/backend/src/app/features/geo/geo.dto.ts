import { Type } from 'class-transformer';
import { IsNumber, Matches, Max, Min } from 'class-validator';
import { PIN_PATTERN } from '@ecotrivia/shared-utility';

export class ReverseGeoQueryDto {
  @Type(() => Number) @IsNumber() @Min(-90) @Max(90) lat: number;
  @Type(() => Number) @IsNumber() @Min(-180) @Max(180) lng: number;
}

export class PinParamDto {
  @Matches(PIN_PATTERN, { message: 'Enter a 6-digit PIN code' }) pin: string;
}
