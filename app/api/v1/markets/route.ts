import { NextRequest } from 'next/server';
import { ok } from '@/server/http/response';
import { marketService } from '@/server/services/market.service';
import type { AssetCategory } from '@/types/domain';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = (searchParams.get('category') || 'all') as AssetCategory | 'all';
  const query = searchParams.get('q') || '';
  const markets = await marketService.listMarkets({ category, query });
  return ok({ markets, isDemo: true });
}
