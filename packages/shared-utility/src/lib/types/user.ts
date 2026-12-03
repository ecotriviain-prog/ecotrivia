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

export interface AuthResponse {
  accessToken: string;
  user: User;
}

/** Customer sign-up (manual). Google sign-up comes later. */
export interface RegisterInput {
  name: string;
  email: string;
  /** 10-digit Indian mobile; +91 is added by the server. */
  phone: string;
  password: string;
}

/** Reply to an admin sign-in code request. */
export interface AdminCodeSent {
  /** Masked address the code went to, e.g. ec•••••@gmail.com */
  sentTo: string;
  expiresInSeconds: number;
  /** Seconds before another code can be requested. */
  resendAfterSeconds: number;
}

export const ADMIN_CODE_LENGTH = 6;
