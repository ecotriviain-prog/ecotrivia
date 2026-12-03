import { Transform } from 'class-transformer';
import { IsEmail, Matches } from 'class-validator';

const lowerTrim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);

export class RequestAdminCodeDto {
  @Transform(lowerTrim)
  @IsEmail()
  email: string;
}

export class VerifyAdminCodeDto {
  @Transform(lowerTrim)
  @IsEmail()
  email: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/\s/g, '') : value))
  @Matches(/^\d{6}$/, { message: 'Enter the 6-digit code' })
  code: string;
}
