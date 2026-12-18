import { ok } from '@/server/http/response';

export async function GET() {
  return ok({
    service: 'biterno-api',
    version: 'v1',
    mode: 'mock-first-demo',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
}
