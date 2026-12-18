import { NextRequest } from 'next/server';
import { accountPrefSchema } from '@/lib/validators/schemas';
import { fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const preferences = await accountService.getAccountPreferences();
  return ok({ preferences });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = accountPrefSchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  const preferences = await accountService.updateAccountPreferences(parsed.data);
  return ok({ preferences });
}
