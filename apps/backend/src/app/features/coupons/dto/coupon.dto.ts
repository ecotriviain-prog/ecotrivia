import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsNumber, IsString, Matches, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { COUPON_CODE_PATTERN, COUPON_LIMITS as L, CouponInput, CouponKind, normalizeCouponCode } from '@ecotrivia/shared-utility';

const KINDS: CouponKind[] = ['PERCENT', 'AMOUNT'];
const code = ({ value }: { value: unknown }) => (typeof value === 'string' ? normalizeCouponCode(value) : value);

export class CouponDto implements CouponInput {
  @Transform(code)
  @Matches(COUPON_CODE_PATTERN, { message: 'Code: 3–20 capital letters, numbers or dashes, e.g. WELCOME10' })
  code: string;

  @IsIn(KINDS) kind: CouponKind;

  @IsNumber({ maxDecimalPlaces: 2 }) @Min(1) @Max(L.amountMax) value: number;

  @ValidateIf((_, v) => v !== null) @IsNumber({ maxDecimalPlaces: 2 }) @Min(1) @Max(10_000_000) minOrder: number | null;

  @ValidateIf((_, v) => v !== null) @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Last valid day: a date' }) expiresOn: string | null;

  @IsBoolean() isActive: boolean;

  @IsBoolean() showOnStore: boolean;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() || null : value))
  @ValidateIf((_, v) => v !== null) @IsString() @MaxLength(L.noteMax)
  note: string | null;
}

export class ApplyCouponDto {
  @IsString() @MaxLength(40) code: string;
  @IsString() @MaxLength(64) cartId: string;
}
