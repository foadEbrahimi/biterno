import { NextRequest } from 'next/server';
import { confirmExchangeSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { ExchangeServiceError, exchangeService } from '@/server/services/exchange.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = confirmExchangeSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }

    const confirmation = await exchangeService.confirmQuote(parsed.data);
    return ok({ confirmation });
  } catch (err) {
    if (err instanceof ExchangeServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Unable to confirm exchange', 500);
  }
}
