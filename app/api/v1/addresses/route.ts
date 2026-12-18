import { NextRequest } from 'next/server';
import { savedAddressPatchSchema, savedAddressSchema } from '@/lib/validators/schemas';
import { fail, fromZodError, ok } from '@/server/http/response';
import { walletService } from '@/server/services/wallet.service';

export async function GET() {
  const addresses = await walletService.listAddresses();
  return ok({ addresses, isDemo: true });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = savedAddressSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const address = await walletService.addAddress(parsed.data);
    const addresses = await walletService.listAddresses();
    return ok({ address, addresses }, 201);
  } catch {
    return fail('INTERNAL_ERROR', 'Failed to save demo destination address', 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = savedAddressPatchSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const updated = await walletService.updateAddressLabel(parsed.data.id, parsed.data.label);
    if (!updated) {
      return fail('NOT_FOUND', 'Saved address not found', 404);
    }
    const addresses = await walletService.listAddresses();
    return ok({ address: updated, addresses });
  } catch {
    return fail('INTERNAL_ERROR', 'Failed to update saved address label', 500);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id')?.trim();
    if (!id) {
      return fail('VALIDATION_ERROR', 'Missing saved address id', 400);
    }
    const removed = await walletService.removeAddress(id);
    if (!removed) {
      return fail('NOT_FOUND', 'Saved address not found', 404);
    }
    const addresses = await walletService.listAddresses();
    return ok({ removed: true, addresses });
  } catch {
    return fail('INTERNAL_ERROR', 'Failed to remove saved address', 500);
  }
}
