import { requestJson } from './httpClient';

export type AuthUser = {
  id: string;
  email: string;
};

export function login(email: string, password: string): Promise<{ user: AuthUser }> {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export function logout(): Promise<{ ok: boolean }> {
  return requestJson('/api/auth/logout', { method: 'POST' });
}

export function fetchMe(): Promise<{ user: AuthUser | null }> {
  return requestJson('/api/auth/me');
}
