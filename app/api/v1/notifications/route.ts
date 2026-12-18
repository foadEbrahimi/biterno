import { NextRequest } from 'next/server';
import { notificationPatchSchema } from '@/lib/validators/schemas';
import { fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const notifications = await accountService.listNotifications();
  return ok({ notifications });
}

export async function PATCH(req: NextRequest) {
  try {
    const text = await req.text();
    if (text.trim()) {
      const parsed = notificationPatchSchema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        return fromZodError(parsed.error);
      }
      if (parsed.data.id) {
        const notifications = await accountService.markNotificationRead(parsed.data.id);
        return ok({ notifications });
      }
    }
  } catch {
    // Fall through to mark-all when empty/non-JSON request
  }
  const notifications = await accountService.markAllNotificationsRead();
  return ok({ notifications });
}

