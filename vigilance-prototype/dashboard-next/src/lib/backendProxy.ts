/**
 * Shared proxy helper for Next.js API Route Handlers.
 * Forwards requests to an explicitly configured FastAPI backend URL (or localhost in local dev)
 * and fails fast so Serverless deployments fall back cleanly to the in-memory store.
 */

export function getConfiguredFastApiUrl(): string | null {
  const configured =
    process.env.FASTAPI_BACKEND_URL ||
    process.env.FASTAPI_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    '';

  if (configured.trim().length > 0) {
    return configured.replace(/\/+$/, '');
  }

  if (process.env.NODE_ENV === 'development') {
    return 'http://127.0.0.1:8000';
  }

  return null;
}

export async function proxyFastApiJson<T>(
  path: string,
  init: RequestInit = {},
  timeoutMs = 1500
): Promise<{ ok: true; data: T; source: string } | { ok: false }> {
  const backendUrl = getConfiguredFastApiUrl();
  if (!backendUrl) {
    return { ok: false };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const headers = new Headers(init.headers);
    if (!headers.has('X-API-Key')) {
      headers.set('X-API-Key', process.env.NEXT_PUBLIC_API_KEY || 'vigilance_sih_2026');
    }

    const res = await fetch(`${backendUrl}${path}`, {
      ...init,
      headers,
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) {
      return { ok: false };
    }

    const data = (await res.json()) as T;
    return { ok: true, data, source: 'FastAPI-Live-Backend' };
  } catch {
    return { ok: false };
  }
}
