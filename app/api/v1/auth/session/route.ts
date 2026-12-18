import { ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const user = await accountService.getSessionUser();
  return ok({ user });
}
