import { Transform, Type } from 'class-transformer';
import { IsEmail, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { NEWSLETTER_EMAIL_MAX, SubscribeInput, SubscribeSource, SubscriberStatus } from '@ecotrivia/shared-utility';

const lowerTrim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value);
const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);
const SOURCES: SubscribeSource[] = ['FOOTER', 'HOME', 'CHECKOUT'];
const STATUSES: SubscriberStatus[] = ['SUBSCRIBED', 'UNSUBSCRIBED'];

export class SubscribeDto implements SubscribeInput {
  @Transform(lowerTrim) @IsEmail({}, { message: 'Enter a valid email address' }) @MaxLength(NEWSLETTER_EMAIL_MAX) email: string;
  @IsIn(SOURCES) source: SubscribeSource;
}

export class AdminSubscriberQueryDto {
  @IsOptional() @IsIn(STATUSES) status?: SubscriberStatus;
  @IsOptional() @Transform(trim) @IsString() @MaxLength(100) search?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10000) page?: number;
}

export class SubscriberStatusDto {
  @IsIn(STATUSES) status: SubscriberStatus;
}
