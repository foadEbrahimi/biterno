import { NextRequest } from 'next/server';
import { depositRequestSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { WalletServiceError, walletService } from '@/server/services/wallet.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = depositRequestSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }

    const deposit = await walletService.recordDemoDeposit(parsed.data);
    const wallet = await walletService.getWallet();
    return ok({ deposit, wallet }, 201);
  } catch (err) {
    if (err instanceof WalletServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Failed to record demo deposit', 500);
  }
}
