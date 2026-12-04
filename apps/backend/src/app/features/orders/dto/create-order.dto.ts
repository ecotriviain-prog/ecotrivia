import { Type } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength, ValidateNested } from 'class-validator';
import { PaymentMethod, ShippingAddress } from '@ecotrivia/shared-utility';

export class ShippingAddressDto implements ShippingAddress {
  @IsString() @MinLength(2) fullName: string;
  @Matches(/^[0-9+\-\s]{7,15}$/, { message: 'phone must be a valid phone number' }) phone: string;
  @IsString() @MinLength(3) line1: string;
  @IsOptional() @IsString() line2?: string;
  @IsString() city: string;
  @IsString() state: string;
  @Matches(/^[0-9A-Za-z\s-]{4,10}$/, { message: 'postalCode is invalid' }) postalCode: string;
  @IsString() country: string;
}

export class CreateOrderDto {
  @IsString() cartId: string;
  @IsEmail() email: string;
  @IsIn(['COD', 'CARD', 'UPI']) paymentMethod: PaymentMethod;
  @ValidateNested() @Type(() => ShippingAddressDto) shippingAddress: ShippingAddressDto;
  /** Checked again here: a code that stopped working since it was applied is refused. */
  @IsOptional() @IsString() @MaxLength(40) couponCode?: string;
  /** Only taken while gift notes are on in store settings; tidied and limited to GIFT_NOTE_MAX. */
  @IsOptional() @IsString() @MaxLength(400) giftMessage?: string;
}
