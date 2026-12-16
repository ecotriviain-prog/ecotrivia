import { IsBoolean } from 'class-validator';

export class NewsletterChoiceDto {
  @IsBoolean() subscribed: boolean;
}
