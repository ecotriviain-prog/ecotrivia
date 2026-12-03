import type { AdminCodeSent, AuthResponse, RegisterInput, User } from '@ecotrivia/shared-utility';
import { http } from './http';

export const authApi = {
  login: (email: string, password: string) => http<AuthResponse>('/auth/login', 'POST', { email, password }),
  register: (input: RegisterInput) => http<AuthResponse>('/auth/register', 'POST', input),
  me: () => http<User>('/auth/me'),

  /** Admin step 1: email a one-time code (only allow-listed admin emails). */
  requestAdminCode: (email: string) => http<AdminCodeSent>('/auth/admin/code', 'POST', { email }),
  /** Admin step 2: exchange the code for an admin session. */
  verifyAdminCode: (email: string, code: string) =>
    http<AuthResponse>('/auth/admin/verify', 'POST', { email, code }),
};
