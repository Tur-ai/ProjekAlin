import { NextResponse } from 'next/server';
import { pythonConnectionError, requestPython } from '@/lib/python-api';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const response = await requestPython('/api/visualisasi', { method: 'POST' });
    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const detail = typeof body === 'object' && body !== null && 'detail' in body
        ? body.detail
        : 'Gagal menghasilkan grafik Python.';
      return NextResponse.json(
        { error: typeof detail === 'string' ? detail : 'Gagal menghasilkan grafik Python.' },
        { status: response.status }
      );
    }

    return new Response(await response.arrayBuffer(), {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="primagraphia-visualisasi.zip"',
      },
    });
  } catch (error) {
    return pythonConnectionError(error);
  }
}
