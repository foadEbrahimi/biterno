import { NextRequest } from 'next/server';
import { loginSchema } from '@/lib/validators/schemas';
import { fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  const user = await accountService.signIn(parsed.data.identifier);
  return ok({ user });
}
