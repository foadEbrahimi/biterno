import { ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function POST() {
  const user = await accountService.signOut();
  return ok({ user });
}
