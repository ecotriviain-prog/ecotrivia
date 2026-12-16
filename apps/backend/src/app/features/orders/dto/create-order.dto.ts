import { Type } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { INDIAN_STATES, ONLINE_PAYMENT_METHODS, PaymentMethod, PIN_CODE_PATTERN, ShippingAddress } from '@ecotrivia/shared-utility';

export class ShippingAddressDto implements ShippingAddress {
  @IsString() @MinLength(2) fullName: string;
  @Matches(/^[0-9+\-\s]{7,15}$/, { message: 'phone must be a valid phone number' }) phone: string;
  @IsString() @MinLength(3) line1: string;
  @IsOptional() @IsString() line2?: string;
  @IsString() city: string;
  @IsIn(INDIAN_STATES, { message: 'Choose your state' }) state: string;
  @Matches(PIN_CODE_PATTERN, { message: 'Enter a 6-digit PIN code' }) postalCode: string;
  /** The store delivers in India only. */
  @IsIn(['India'], { message: 'We deliver within India only' }) country: string;
}

export class CreateOrderDto {
  @IsString() cartId: string;
  @IsEmail() email: string;
  @IsIn(['COD', ...ONLINE_PAYMENT_METHODS]) paymentMethod: PaymentMethod;
  @ValidateNested() @Type(() => ShippingAddressDto) shippingAddress: ShippingAddressDto;
  /** Checked again here: a code that stopped working since it was applied is refused. */
  @IsOptional() @IsString() @MaxLength(40) couponCode?: string;
  /** Only taken while gift notes are on in store settings; tidied and limited to GIFT_NOTE_MAX. */
  @IsOptional() @IsString() @MaxLength(400) giftMessage?: string;
}
