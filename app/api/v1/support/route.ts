import { NextRequest } from 'next/server';
import { supportReplySchema, supportTicketSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { AccountServiceError, accountService } from '@/server/services/account.service';

export async function GET() {
  const tickets = await accountService.listSupportTickets();
  return ok({ tickets });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = supportTicketSchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  const ticket = await accountService.createSupportTicket(parsed.data);
  const tickets = await accountService.listSupportTickets();
  return ok({ ticket, tickets }, 201);
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const parsed = supportReplySchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }
  try {
    const ticket = await accountService.replyOrCloseSupportTicket(parsed.data);
    const tickets = await accountService.listSupportTickets();
    return ok({ ticket, tickets });
  } catch (error) {
    if (error instanceof AccountServiceError) {
      return fail(error.code, error.message, error.statusCode);
    }
    throw error;
  }
}

