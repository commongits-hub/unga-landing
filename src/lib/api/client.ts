import { siteConfig } from '@/config/site';

export type ApiMode = typeof siteConfig.api.mode;
export const apiMode: ApiMode = siteConfig.api.mode;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown,
  ) {
    super(message);
  }
}

/** Browser → this app's API (siteConfig.api.baseUrl). JSON in, JSON out, 6s timeout. */
export async function api<T>(path: string, init: { method?: 'GET' | 'POST'; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`${siteConfig.api.baseUrl}${path}`, {
    method: init.method ?? 'GET',
    headers: init.body === undefined ? undefined : { 'content-type': 'application/json' },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
    cache: 'no-store',
    signal: AbortSignal.timeout(6000),
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const msg = (body as { error?: string } | null)?.error ?? `${init.method ?? 'GET'} ${path} → ${res.status}`;
    throw new ApiError(msg, res.status, body);
  }
  return body as T;
}

/** Fetch JSON from a third-party API with a timeout (works on server and in the browser). */
export async function getJson<T>(url: string, init: RequestInit & { next?: { revalidate?: number } } = {}): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(5000), ...init });
  if (!res.ok) throw new Error(`GET ${url} → ${res.status}`);
  return (await res.json()) as T;
}

/** Shared percent formatter: <10 → one decimal, ≥10 → integer. Uses a true minus sign. */
export function formatPct(value: number, { signed = false } = {}): string {
  const abs = Math.abs(value);
  const num = abs >= 10 ? abs.toFixed(0) : abs.toFixed(1);
  const sign = value < 0 ? '−' : signed ? '+' : '';
  return `${sign}${num}%`;
}
