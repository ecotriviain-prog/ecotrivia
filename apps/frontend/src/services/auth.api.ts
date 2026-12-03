import type { UpdateProfileInput, User } from '@ecotrivia/shared-utility';
import { http } from './http';

/** Sign-in itself happens with Clerk in the browser; these calls bridge to our own user row. */
export const authApi = {
  /** Our user for the current Clerk session (created on first call). */
  me: () => http<User>('/auth/me'),
  /** Re-copy name / email / phone from Clerk. */
  sync: () => http<User>('/auth/sync', 'POST'),
  /** Admin step 0: 403 unless the email is allow-listed; makes sure Clerk can email it a code. */
  prepareAdmin: (email: string) => http<{ ok: true }>('/auth/admin/prepare', 'POST', { email }),
  updateProfile: (input: UpdateProfileInput) => http<User>('/users/me', 'PATCH', input),
};
