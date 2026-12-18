import { NextRequest } from 'next/server';
import { badRequest, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const sessions = await accountService.listSessions();
  return ok({ sessions });
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get('id');
  const allOther = searchParams.get('allOther') === 'true';

  if (allOther) {
    await accountService.revokeAllOtherSessions();
    const sessions = await accountService.listSessions();
    return ok({ sessions, message: 'All other sessions terminated' });
  }

  if (!sessionId) {
    return badRequest('Session ID or allOther flag required');
  }

  const success = await accountService.revokeSession(sessionId);
  if (!success) {
    return badRequest('Session not found or already terminated');
  }

  const sessions = await accountService.listSessions();
  return ok({ sessions, message: 'Session revoked successfully' });
}
