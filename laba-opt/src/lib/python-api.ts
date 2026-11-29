import { NextResponse } from 'next/server';

const API_BASE_URL = (process.env.PYTHON_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const REQUEST_TIMEOUT_MS = 60_000;

export function pythonApiUrl(path: string) {
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function requestPython(path: string, init: RequestInit = {}) {
  return fetch(pythonApiUrl(path), {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
}

export async function jsonProxyResponse(response: Response) {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = typeof body === 'object' && body !== null && 'detail' in body
      ? body.detail
      : undefined;
    const message = Array.isArray(detail)
      ? detail.map((item) => {
        if (typeof item !== 'object' || item === null || !('msg' in item)) return '';
        return String(item.msg);
      }).filter(Boolean).join(' ')
      : typeof detail === 'string'
        ? detail
        : 'Layanan Python menolak permintaan.';
    return NextResponse.json({ error: message }, { status: response.status });
  }
  return NextResponse.json(body, { status: response.status });
}

export function pythonConnectionError(error: unknown) {
  const timedOut = error instanceof Error && (
    error.name === 'TimeoutError' || error.name === 'AbortError'
  );
  return NextResponse.json(
    { error: timedOut ? 'Layanan Python melewati batas waktu 60 detik.' : 'Layanan Python tidak dapat dijangkau.' },
    { status: timedOut ? 504 : 503 }
  );
}
