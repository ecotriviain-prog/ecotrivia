import { IsBoolean, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { ADDRESS_LABEL_MAX, AddressInput, INDIAN_STATES, PIN_CODE_PATTERN } from '@ecotrivia/shared-utility';

/** Same rules as the checkout's delivery address (India only). */
export class AddressDto implements AddressInput {
  @IsOptional() @IsString() @MaxLength(ADDRESS_LABEL_MAX) label?: string;
  @IsString() @MinLength(2) @MaxLength(80) fullName: string;
  @Matches(/^[0-9+\-\s]{7,15}$/, { message: 'phone must be a valid phone number' }) phone: string;
  @IsString() @MinLength(3) @MaxLength(200) line1: string;
  @IsOptional() @IsString() @MaxLength(200) line2?: string;
  @IsString() @MinLength(2) @MaxLength(80) city: string;
  @IsIn(INDIAN_STATES, { message: 'Choose your state' }) state: string;
  @Matches(PIN_CODE_PATTERN, { message: 'Enter a 6-digit PIN code' }) postalCode: string;
  @IsOptional() @IsBoolean() isDefault?: boolean;
}
