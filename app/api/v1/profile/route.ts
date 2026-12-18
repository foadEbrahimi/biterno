import { NextRequest } from 'next/server';
import { changePasswordSchema, profileUpdateSchema } from '@/lib/validators/schemas';
import { badRequest, fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const user = await accountService.getSessionUser();
  return ok({ user });
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as Record<string, unknown>;
  const action = body.action as string | undefined;

  if (action === 'toggle-2fa') {
    const user = await accountService.toggleTwoFactor();
    return ok({ user });
  }

  if (action === 'change-password') {
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const res = await accountService.changePassword(
      parsed.data.currentPassword,
      parsed.data.newPassword
    );
    return ok(res);
  }

  const parsed = profileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  const user = await accountService.updateProfile(parsed.data);
  return ok({ user });
}
