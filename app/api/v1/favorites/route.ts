import { NextRequest } from 'next/server';
import { favoriteToggleSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const favorites = await accountService.listFavorites();
  return ok({ favorites, isDemo: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = favoriteToggleSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const favorites = await accountService.toggleFavorite(parsed.data.assetCode);
    return ok({ favorites });
  } catch {
    return fail('INTERNAL_ERROR', 'Failed to toggle favorite asset', 500);
  }
}
