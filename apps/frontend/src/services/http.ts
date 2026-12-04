import { getToken } from '@clerk/react';
import type { ApiError } from '@ecotrivia/shared-utility';

const BASE_URL = '/api';

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** The Clerk session token, or null when signed out (or if Clerk couldn't load). */
const sessionToken = async (): Promise<string | null> => {
  try {
    return await getToken();
  } catch {
    return null;
  }
};

export async function http<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  const token = await sessionToken();
  // FormData (file uploads) sets its own multipart Content-Type with the boundary.
  const isForm = body instanceof FormData;
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      ...(body !== undefined && !isForm && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });

  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as ApiError | null;
    const message = Array.isArray(err?.message) ? err.message.join(', ') : err?.message;
    throw new HttpError(res.status, message ?? res.statusText);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const toQueryString = (params: object): string => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
};

/** Downloads a signed-in GET as a file (e.g. a CSV export) under `filename`. */
export async function downloadFile(path: string, filename: string): Promise<void> {
  const token = await sessionToken();
  const res = await fetch(`${BASE_URL}${path}`, { headers: { ...(token && { Authorization: `Bearer ${token}` }) } });
  if (!res.ok) {
    const err = (await res.json().catch(() => null)) as ApiError | null;
    throw new HttpError(res.status, (Array.isArray(err?.message) ? err.message.join(', ') : err?.message) ?? res.statusText);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
