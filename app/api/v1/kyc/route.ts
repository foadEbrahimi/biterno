import { NextRequest } from 'next/server';
import { kycDocumentSchema, kycIdentitySchema } from '@/lib/validators/schemas';
import { fromZodError, ok } from '@/server/http/response';
import { accountService } from '@/server/services/account.service';

export async function GET() {
  const kyc = await accountService.getKycDetails();
  return ok({ kyc });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Record<string, unknown>;
  const action = body.action as string | undefined;

  if (action === 'submit-documents') {
    const parsed = kycDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return fromZodError(parsed.error);
    }
    const updated = await accountService.updateKycDetails({
      documentType: parsed.data.documentType,
      frontUploaded: true,
      backUploaded: !!parsed.data.backFilename,
      currentStep: 3,
      status: 'review_pending',
      submissionDateFa: '۱۴۰۵/۰۹/۲۷',
      submissionDateEn: new Date().toISOString().slice(0, 10),
      remarksFa: 'مدارک شما با موفقیت ثبت شد و در صف بررسی نمونه کارشناسان قرار دارد.',
      remarksEn: 'Documents uploaded successfully and queued for demo specialist review.',
    });
    return ok({ kyc: updated });
  }

  // Identity form or step update
  const parsed = kycIdentitySchema.safeParse(body);
  if (!parsed.success) {
    return fromZodError(parsed.error);
  }

  const updated = await accountService.updateKycDetails({
    fatherName: parsed.data.fatherName,
    nationalCode: parsed.data.nationalCode,
    birthDate: parsed.data.birthDate,
    postalCode: parsed.data.postalCode,
    address: parsed.data.address,
    currentStep: 2,
    status: 'in_progress',
  });
  return ok({ kyc: updated });
}
