import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import { ClerkAuthService } from '../../features/auth/clerk-auth.service';
import { AuthUser } from '../interfaces/auth-user.interface';

type AuthRequest = Request & { user?: AuthUser };

const extractToken = (req: Request): string | undefined => {
  const [type, token] = req.headers.authorization?.split(' ') ?? [];
  return type === 'Bearer' ? token : undefined;
};

/** Requires a valid Clerk session token; attaches the user to `req.user`. */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly clerk: ClerkAuthService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const token = extractToken(req);
    if (!token) throw new UnauthorizedException('Please sign in');
    req.user = await this.clerk.authenticate(token);
    return true;
  }
}

/** Attaches `req.user` when a valid session token is present, but never blocks the request. */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private readonly clerk: ClerkAuthService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest<AuthRequest>();
    const token = extractToken(req);
    if (token) {
      try {
        req.user = await this.clerk.authenticate(token);
      } catch {
        /* treat as guest */
      }
    }
    return true;
  }
}
