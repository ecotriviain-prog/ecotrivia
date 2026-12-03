import { Transform } from 'class-transformer';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { RegisterInput } from '@ecotrivia/shared-utility';

/** "+91 98765-43210", "098765 43210", "9876543210" → "9876543210" */
const normalisePhone = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.replace(/[\s-]/g, '').replace(/^(\+91|91|0)(?=\d{10}$)/, '') : value;

export class RegisterDto implements RegisterInput {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsEmail()
  email: string;

  @Transform(normalisePhone)
  @Matches(/^[6-9]\d{9}$/, { message: 'Enter a valid 10-digit Indian mobile number' })
  phone: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72) // bcrypt ignores bytes after 72
  password: string;
}
