import type { AuthResponse, User } from '@e-garden/shared-utility';
import { http } from './http';

export const authApi = {
  login: (email: string, password: string) =>
    http<AuthResponse>('/auth/login', 'POST', { email, password }),
  register: (name: string, email: string, password: string) =>
    http<AuthResponse>('/auth/register', 'POST', { name, email, password }),
  me: () => http<User>('/auth/me'),
};
