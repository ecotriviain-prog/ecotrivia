import { getToken } from '@clerk/react';
import { API_PREFIX, type ApiError } from '@ecotrivia/shared-utility';

// Default /api: locally Vite passes it to the backend; on AWS, Caddy does (same address as the site).
// A full address can be set as VITE_API_URL at build time if the API ever moves to its own host.
// Either form works: "https://api.example.com" or "https://api.example.com/api".
const BASE_URL = (() => {
  const url = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
  return url.endsWith(`/${API_PREFIX}`) ? url : `${url}/${API_PREFIX}`;
})();

/** The API's message(s); nested field paths like "shippingAddress." are dropped from validation messages. */
const errorText = (err: ApiError | null) =>
  Array.isArray(err?.message) ? err.message.map((m) => m.replace(/^(?:[A-Za-z]+\.)+/, '')).join(', ') : err?.message;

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
    throw new HttpError(res.status, errorText(err) ?? res.statusText);
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

export const toQueryString = (params: object): string => {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    // Arrays repeat the key: ?filter=a&filter=b
    if (Array.isArray(v)) v.forEach((x) => qs.append(k, String(x)));
    else if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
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
    throw new HttpError(res.status, errorText(err) ?? res.statusText);
  }
  const url = URL.createObjectURL(await res.blob());
  const a = Object.assign(document.createElement('a'), { href: url, download: filename });
  document.body.append(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
