import { NextRequest } from 'next/server';
import { withdrawalRequestSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { WalletServiceError, walletService } from '@/server/services/wallet.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = withdrawalRequestSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }

    const withdrawal = await walletService.requestDemoWithdrawal(parsed.data);
    const wallet = await walletService.getWallet();
    return ok({ withdrawal, wallet }, 201);
  } catch (err) {
    if (err instanceof WalletServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Failed to submit demo withdrawal request', 500);
  }
}
