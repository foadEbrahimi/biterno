import { NextRequest } from 'next/server';
import { ok } from '@/server/http/response';
import { walletService } from '@/server/services/wallet.service';
import type { Transaction } from '@/types/domain';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const type = (searchParams.get('type') || 'all') as Transaction['type'] | 'all';
  const transactions = await walletService.listTransactions(type);
  return ok({ transactions, isDemo: true });
}
