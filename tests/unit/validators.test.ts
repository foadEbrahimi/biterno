import { describe, expect, it } from 'vitest';
import {
  accountPrefSchema,
  changePasswordSchema,
  confirmExchangeSchema,
  depositRequestSchema,
  favoriteToggleSchema,
  kycDocumentSchema,
  kycIdentitySchema,
  loginSchema,
  notificationPatchSchema,
  notificationPrefSchema,
  quoteRequestSchema,
  savedAddressPatchSchema,
  savedAddressSchema,
  supportReplySchema,
  supportTicketSchema,
  withdrawalRequestSchema,
} from '@/lib/validators/schemas';

describe('Shared Zod validators', () => {
  it('validates instant exchange quote requests and rejects identical pairs', () => {
    const valid = quoteRequestSchema.safeParse({
      fromCode: 'USDT',
      toCode: 'IRR',
      amount: '500.25',
    });
    expect(valid.success).toBe(true);

    const samePair = quoteRequestSchema.safeParse({
      fromCode: 'USD',
      toCode: 'USD',
      amount: '100',
    });
    expect(samePair.success).toBe(false);

    const badAmount = quoteRequestSchema.safeParse({
      fromCode: 'USD',
      toCode: 'IRR',
      amount: '-50',
    });
    expect(badAmount.success).toBe(false);
  });

  it('validates exchange confirmation idempotency payload', () => {
    expect(
      confirmExchangeSchema.safeParse({
        quoteId: 'qt-12345',
        idempotencyKey: 'idem-key-123456',
      }).success
    ).toBe(true);
  });

  it('validates auth login and wallet deposit/withdraw schemas with optional channel/network', () => {
    expect(
      loginSchema.safeParse({ identifier: 'user@biterno.com', password: 'secretpassword' })
        .success
    ).toBe(true);

    expect(
      depositRequestSchema.safeParse({
        assetCode: 'USDT',
        amount: '250',
        channelType: 'crypto',
        methodOrNetwork: 'Sample Network A',
      }).success
    ).toBe(true);

    expect(
      withdrawalRequestSchema.safeParse({
        assetCode: 'USDT',
        amount: '50',
        channelType: 'crypto',
        methodOrNetwork: 'Sample Network B',
        destinationLabel: 'DEMO-DEST-ADDR-92F1',
      }).success
    ).toBe(true);
  });

  it('validates saved addresses, label patches, and favorite toggles', () => {
    expect(
      savedAddressSchema.safeParse({
        assetCode: 'USDT',
        label: 'Primary Demo Wallet',
        networkOrChannel: 'Sample Network A',
        addressFull: 'DEMO-ADDR-9988776655',
        category: 'crypto',
      }).success
    ).toBe(true);

    expect(
      savedAddressSchema.safeParse({
        assetCode: 'USDT',
        label: 'A',
        networkOrChannel: 'Sample Network A',
        addressFull: '123',
        category: 'crypto',
      }).success
    ).toBe(false);

    expect(savedAddressPatchSchema.safeParse({ id: 'addr-1', label: 'Updated Label' }).success).toBe(
      true
    );
    expect(savedAddressPatchSchema.safeParse({ id: 'addr-1', label: 'X' }).success).toBe(false);

    expect(favoriteToggleSchema.safeParse({ assetCode: 'BTC' }).success).toBe(true);
    expect(favoriteToggleSchema.safeParse({ assetCode: 'INVALID' }).success).toBe(false);
  });

  it('validates password change and enforces match and min length', () => {
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'oldpassword123',
        newPassword: 'NewSecurePass@2026',
        confirmPassword: 'NewSecurePass@2026',
      }).success
    ).toBe(true);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'oldpassword123',
        newPassword: 'NewSecurePass@2026',
        confirmPassword: 'MismatchPassword',
      }).success
    ).toBe(false);

    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'short',
        newPassword: 'short',
        confirmPassword: 'short',
      }).success
    ).toBe(false);
  });

  it('validates KYC identity and document schemas', () => {
    expect(
      kycIdentitySchema.safeParse({
        legalFirstName: 'Amirhossein',
        legalLastName: 'Rezaei',
        fatherName: 'Mohammadreza',
        nationalCode: '0012345678',
        birthDate: '1372/05/18',
        postalCode: '1987654321',
        address: 'Tehran, Valiasr St, No 12',
      }).success
    ).toBe(true);

    expect(
      kycDocumentSchema.safeParse({
        documentType: 'national_id',
        frontFilename: 'front_id.jpg',
        backFilename: 'back_id.jpg',
      }).success
    ).toBe(true);

    expect(
      kycDocumentSchema.safeParse({
        documentType: 'invalid_type',
        frontFilename: '',
      }).success
    ).toBe(false);
  });

  it('validates notification preferences and account preferences schemas', () => {
    expect(
      notificationPrefSchema.safeParse({
        security: { inApp: true, email: true, sms: true },
        transactions: { inApp: true, email: true, sms: false },
        priceAlerts: { inApp: true, email: false, sms: false },
        announcements: { inApp: true, email: true, sms: false },
      }).success
    ).toBe(true);

    expect(
      accountPrefSchema.safeParse({
        language: 'fa',
        theme: 'dark',
        calendar: 'jalali',
        baseCurrency: 'IRR',
      }).success
    ).toBe(true);
  });

  it('validates support tickets, replies, and notification patch schemas', () => {
    expect(
      supportTicketSchema.safeParse({
        subject: 'Demo withdrawal status inquiry',
        category: 'wallet',
        relatedTxRef: 'BT-DEMO-87940',
        attachmentName: 'demo-attachment.png',
        message: 'Could you please verify this demo withdrawal tracking ID?',
      }).success
    ).toBe(true);

    expect(
      supportTicketSchema.safeParse({
        subject: 'Hi',
        category: 'wallet',
        message: 'short',
      }).success
    ).toBe(false);

    expect(
      supportReplySchema.safeParse({
        ticketId: 'TK-DEMO-104',
        action: 'reply',
        message: 'Follow-up note for demo team',
      }).success
    ).toBe(true);

    expect(notificationPatchSchema.safeParse({}).success).toBe(true);
    expect(notificationPatchSchema.safeParse({ id: 'notif-1' }).success).toBe(true);
  });
});


