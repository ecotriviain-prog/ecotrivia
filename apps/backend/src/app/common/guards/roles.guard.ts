import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@ecotrivia/shared-utility';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { JwtPayload } from '../interfaces/jwt-payload.interface';

/** Use after JwtAuthGuard: `@UseGuards(JwtAuthGuard, RolesGuard) @Roles('ADMIN')`. */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!required?.length) return true;
    const user: JwtPayload | undefined = ctx.switchToHttp().getRequest().user;
    if (!user || !required.includes(user.role)) {
      throw new ForbiddenException('You do not have permission to do this');
    }
    // Belt and braces: an ADMIN token is only honoured while its email is still allow-listed,
    // so removing someone from ADMIN_EMAILS revokes access immediately.
    if (required.includes('ADMIN') && user.role === 'ADMIN') {
      const allowed = this.config.get<string[]>('admin.emails', []);
      if (!allowed.includes(user.email.toLowerCase())) {
        throw new ForbiddenException('Admin access has been revoked for this account');
      }
    }
    return true;
  }
}
