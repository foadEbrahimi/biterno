import { NextRequest } from 'next/server';
import { poolConfigSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { AccountServiceError, accountService } from '@/server/services/account.service';

export async function GET() {
  const [pools, participations] = await Promise.all([
    accountService.listPools(),
    accountService.listPoolParticipations(),
  ]);
  return ok({ pools, participations });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = poolConfigSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const result = await accountService.enrollPool(
      parsed.data.poolId,
      parsed.data.allocationAmount,
      parsed.data.assetCode
    );
    const [pools, participations] = await Promise.all([
      accountService.listPools(),
      accountService.listPoolParticipations(),
    ]);
    return ok({
      pool: result.pool,
      participation: result.participation,
      pools,
      participations,
    });
  } catch (err) {
    if (err instanceof AccountServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Failed to record demo pool participation', 500);
  }
}
