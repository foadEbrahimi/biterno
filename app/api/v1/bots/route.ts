import { NextRequest } from 'next/server';
import { botConfigSchema, botStatusPatchSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { AccountServiceError, accountService } from '@/server/services/account.service';

export async function GET() {
  const bots = await accountService.listBots();
  return ok({ bots });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = botConfigSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const bot = await accountService.createBot(parsed.data);
    const bots = await accountService.listBots();
    return ok({ bot, bots }, 201);
  } catch (err) {
    if (err instanceof AccountServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Failed to create trading bot configuration', 500);
  }
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const parsed = botStatusPatchSchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  const updated = await accountService.toggleBot(
    parsed.data.id,
    parsed.data.action ?? 'toggle'
  );
  if (!updated) {
    return fail('BOT_NOT_FOUND', 'Trading bot config not found', 404);
  }
  const bots = await accountService.listBots();
  return ok({ bot: updated, bots });
}
