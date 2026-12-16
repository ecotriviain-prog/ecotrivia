export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  email: string;
  name: string;
  /** E.164, e.g. +919876543210 */
  phone?: string;
  role: UserRole;
  createdAt: string;
}

/** Profile fields a signed-in user can change (PATCH /users/me). */
export interface UpdateProfileInput {
  name?: string;
  /** 10-digit Indian mobile; +91 is added by the server. */
  phone?: string;
}

/** Length of the one-time codes Clerk emails (sign-in, sign-up verification). */
export const AUTH_CODE_LENGTH = 6;

/** The account page's header and settings: when they joined, how many orders, and the newsletter switch. */
export interface AccountSummary {
  memberSince: string;
  orderCount: number;
  /** Signed up for offers and plant tips by email. */
  newsletter: boolean;
}
