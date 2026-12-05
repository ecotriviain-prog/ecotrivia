import { Transform, Type } from 'class-transformer';
import { IsEmail, IsIn, IsInt, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min, MinLength, ValidateIf } from 'class-validator';
import {
  AdminEnquiryUpdate, ENQUIRY_LIMITS as L, ENQUIRY_STATUSES, EnquiryInput, EnquiryLocations, EnquirySource, EnquiryStatus,
} from '@ecotrivia/shared-utility';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
/** "98765 43210" or "+91 98765-43210" → "9876543210". */
const digits = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '') : value;
const emptyToUndefined = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() || undefined : value);
const SOURCES: EnquirySource[] = ['QUOTE', 'CALLBACK', 'SERVICE'];
const LOCATIONS: EnquiryLocations[] = ['SINGLE', 'MULTIPLE'];

/** Which fields the call-back form needs beyond these is checked in the service. */
export class SaveEnquiryDto implements EnquiryInput {
  @IsIn(SOURCES) source: EnquirySource;
  /** Product requests only (SERVICE has none). */
  @ValidateIf((o: SaveEnquiryDto) => o.source !== 'SERVICE') @IsUUID('all') productId?: string;
  @IsOptional() @IsUUID('all') variantId?: string;
  @Transform(trim) @IsString() @MinLength(2, { message: 'Enter your name' }) @MaxLength(L.nameMax) name: string;
  @Transform(digits) @IsString() @Matches(/^[6-9]\d{9}$/, { message: 'Enter a 10-digit mobile number' }) phone: string;
  @IsOptional() @Transform(emptyToUndefined) @IsEmail({}, { message: 'Enter a valid email address' }) @MaxLength(L.emailMax) email?: string;
  @IsOptional() @Transform(emptyToUndefined) @IsString() @MaxLength(L.companyMax) company?: string;
  @IsOptional() @Transform(emptyToUndefined) @IsString() @MaxLength(L.quantityMax) quantity?: string;
  @IsOptional() @IsIn(LOCATIONS) locations?: EnquiryLocations;
  /** SERVICE: checked against the Garden Services form's own lists in the service. */
  @IsOptional() @Transform(emptyToUndefined) @IsString() @MaxLength(L.cityMax) city?: string;
  @IsOptional() @Transform(emptyToUndefined) @IsString() @MaxLength(L.serviceMax) service?: string;
  @IsOptional() @Transform(emptyToUndefined) @IsString() @MaxLength(L.messageMax) message?: string;
}

export class AdminEnquiryQueryDto {
  @IsOptional() @IsIn(ENQUIRY_STATUSES) status?: EnquiryStatus;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(100) search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(1000) page?: number;
}

export class UpdateEnquiryDto implements AdminEnquiryUpdate {
  @IsIn(ENQUIRY_STATUSES) status: EnquiryStatus;
  @Transform(trim) @IsString() @MaxLength(L.noteMax) note: string;
}
