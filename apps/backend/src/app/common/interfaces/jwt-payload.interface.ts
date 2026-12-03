import { UserRole } from '@ecotrivia/shared-utility';

export interface JwtPayload {
  sub: string;
  email: string;
  role: UserRole;
}
