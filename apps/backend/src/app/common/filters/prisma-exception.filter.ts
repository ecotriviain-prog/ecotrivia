import { ArgumentsHost, Catch, ExceptionFilter, HttpStatus, Logger } from '@nestjs/common';
import { Response } from 'express';
import { Prisma } from '../../../generated/prisma/client';

/** Maps known Prisma errors (unique, foreign key, not found) to clean HTTP responses; unknown codes → logged 500. */
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(PrismaExceptionFilter.name);
  private static readonly MAP: Record<string, { status: number; message: string }> = {
    P2002: { status: HttpStatus.CONFLICT, message: 'A record with this value already exists' },
    P2003: { status: HttpStatus.BAD_REQUEST, message: 'A referenced record does not exist' },
    P2025: { status: HttpStatus.NOT_FOUND, message: 'Record not found' },
  };

  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    const mapped = PrismaExceptionFilter.MAP[exception.code];
    if (!mapped) {
      this.logger.error(exception);
      res.status(500).json({ statusCode: 500, message: 'Something went wrong' });
      return;
    }
    res.status(mapped.status).json({ statusCode: mapped.status, message: mapped.message });
  }
}
