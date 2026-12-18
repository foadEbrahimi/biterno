import { NextRequest } from 'next/server';
import { fail, ok } from '@/server/http/response';
import { marketService } from '@/server/services/market.service';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const currency = await marketService.getMarketByCode(code);
  if (!currency) {
    return fail('ASSET_NOT_FOUND', `Asset ${code.toUpperCase()} not found`, 404);
  }
  return ok({ currency, isDemo: true });
}
