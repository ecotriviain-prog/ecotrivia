import { UserRole } from '@e-garden/shared-utility';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}
