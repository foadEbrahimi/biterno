import { NextRequest } from 'next/server';
import { quoteRequestSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { ExchangeServiceError, exchangeService } from '@/server/services/exchange.service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = quoteRequestSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }

    const quote = await exchangeService.createQuote(parsed.data);
    return ok({ quote });
  } catch (err) {
    if (err instanceof ExchangeServiceError) {
      return fail(err.code, err.message, err.statusCode);
    }
    return fail('INTERNAL_ERROR', 'Unable to calculate exchange quote', 500);
  }
}
