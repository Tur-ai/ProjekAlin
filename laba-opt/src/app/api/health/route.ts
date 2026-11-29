import { jsonProxyResponse, pythonConnectionError, requestPython } from '@/lib/python-api';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const response = await requestPython('/health');
    return jsonProxyResponse(response);
  } catch (error) {
    return pythonConnectionError(error);
  }
}
