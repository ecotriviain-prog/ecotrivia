import {
  ForbiddenException,
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClerkClient, createClerkClient, verifyToken } from '@clerk/backend';
import type { User as ClerkUser } from '@clerk/backend';
import { UserRole } from '@ecotrivia/shared-utility';
import { AuthUser } from '../../common/interfaces/auth-user.interface';
import { UsersService } from '../users/users.service';

/** How long a resolved user is reused before we look at the DB again. */
const CACHE_MS = 60_000;

/**
 * Clerk owns sign-in (passwords, email codes, Google). This service turns a Clerk
 * session token into our own user row in ingestdb.users — created on first sight,
 * so carts and orders keep pointing at a local uuid.
 *
 * Role is never taken from the client: an account is ADMIN only while its verified
 * primary email is in ADMIN_EMAILS.
 */
@Injectable()
export class ClerkAuthService implements OnModuleInit {
  private readonly logger = new Logger(ClerkAuthService.name);
  private clerk!: ClerkClient;
  private secretKey!: string;
  private authorizedParties!: string[];
  private readonly cache = new Map<string, { user: AuthUser; at: number }>();

  constructor(
    private readonly config: ConfigService,
    private readonly users: UsersService,
  ) {}

  onModuleInit() {
    this.secretKey = this.config.getOrThrow<string>('clerk.secretKey');
    this.authorizedParties = this.config.get<string[]>('clerk.authorizedParties', []);
    this.clerk = createClerkClient({ secretKey: this.secretKey });
  }

  isAdminEmail(email: string): boolean {
    return this.config.get<string[]>('admin.emails', []).includes(email.toLowerCase());
  }

  roleFor(email: string): UserRole {
    return this.isAdminEmail(email) ? 'ADMIN' : 'CUSTOMER';
  }

  /** Verifies the session token and returns our user for it. */
  async authenticate(token: string): Promise<AuthUser> {
    let clerkUserId: string;
    try {
      const claims = await verifyToken(token, {
        secretKey: this.secretKey,
        authorizedParties: this.authorizedParties.length ? this.authorizedParties : undefined,
      });
      clerkUserId = claims.sub;
    } catch {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }

    const hit = this.cache.get(clerkUserId);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.user;

    const row = (await this.users.findByClerkId(clerkUserId)) ?? (await this.sync(clerkUserId));
    const user: AuthUser = { sub: row.id, clerkUserId, email: row.email, role: this.roleFor(row.email) };
    if (row.role !== user.role) await this.users.setRole(row.id, user.role);
    this.cache.set(clerkUserId, { user, at: Date.now() });
    return user;
  }

  /** Copies the Clerk profile into ingestdb.users (insert or update) and returns the row. */
  async sync(clerkUserId: string) {
    const cu = await this.clerk.users.getUser(clerkUserId);
    const email = primaryEmail(cu);
    if (!email) throw new UnauthorizedException('Your account has no verified email address');
    this.cache.delete(clerkUserId);
    return this.users.upsertFromClerk({
      clerkUserId,
      email,
      name: displayName(cu, email),
      phone: phoneFromMetadata(cu.unsafeMetadata),
      role: this.roleFor(email),
    });
  }

  /**
   * Admin sign-in, step 0: confirm the email is allow-listed and make sure a Clerk user
   * exists for it (with no password), so the browser can sign in with an email code.
   */
  async prepareAdmin(email: string): Promise<{ ok: true }> {
    if (!this.isAdminEmail(email)) throw new ForbiddenException("This email doesn't have admin access");
    const { data } = await this.clerk.users.getUserList({ emailAddress: [email], limit: 1 });
    if (!data.length) {
      this.logger.log(`Creating Clerk user for admin ${email}`);
      try {
        await this.clerk.users.createUser({
          emailAddress: [email],
          firstName: 'EcoTrivia',
          lastName: 'Admin',
          skipPasswordRequirement: true,
        });
      } catch (err) {
        const detail = (err as { errors?: { longMessage?: string }[] }).errors?.[0]?.longMessage;
        this.logger.error(`Clerk refused to create the admin user: ${detail ?? err}`);
        throw new ServiceUnavailableException(
          'Admin sign-in is not set up yet: the Clerk instance settings rejected the account. Check the server log.',
        );
      }
    }
    return { ok: true };
  }
}

const primaryEmail = (cu: ClerkUser): string | undefined => {
  const e = cu.emailAddresses.find((x) => x.id === cu.primaryEmailAddressId);
  return e && e.verification?.status === 'verified' ? e.emailAddress.toLowerCase() : undefined;
};

const displayName = (cu: ClerkUser, email: string) =>
  [cu.firstName, cu.lastName].filter(Boolean).join(' ').trim() || email.split('@')[0];

/** Registration stores the 10-digit mobile in unsafeMetadata.phone; we keep it only if valid. */
const phoneFromMetadata = (meta: Record<string, unknown> | undefined): string | undefined => {
  const raw = typeof meta?.phone === 'string' ? meta.phone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '') : '';
  return /^[6-9]\d{9}$/.test(raw) ? `+91${raw}` : undefined;
};
