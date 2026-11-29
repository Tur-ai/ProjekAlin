import { NextResponse } from 'next/server';
import { jsonProxyResponse, pythonConnectionError, requestPython } from '@/lib/python-api';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Body permintaan harus berupa JSON yang valid.' }, { status: 400 });
  }

  try {
    const response = await requestPython('/api/simulasi', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return jsonProxyResponse(response);
  } catch (error) {
    return pythonConnectionError(error);
  }
}
