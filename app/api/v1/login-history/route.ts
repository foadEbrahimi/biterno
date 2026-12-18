import { ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const loginHistory = await accountService.listLoginHistory();
  return ok({ loginHistory });
}
