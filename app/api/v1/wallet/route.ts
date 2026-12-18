import { ok } from '@/server/http/response';
import { walletService } from '@/server/services/wallet.service';

export async function GET() {
  const wallet = await walletService.getWallet();
  const deposits = await walletService.listDepositHistory();
  const withdrawals = await walletService.listWithdrawalHistory();
  return ok({ wallet, deposits, withdrawals });
}
