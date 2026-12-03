import { UserRole } from '@ecotrivia/shared-utility';

/** The signed-in user attached to `req.user` by AuthGuard / OptionalAuthGuard. */
export interface AuthUser {
  /** Our id (ingestdb.users.id). */
  sub: string;
  /** Clerk's user id (user_...). */
  clerkUserId: string;
  email: string;
  role: UserRole;
}
