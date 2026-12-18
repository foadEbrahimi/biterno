import { z } from 'zod';
import { isValidPositiveDecimal } from '@/lib/finance/decimal';

export const currencyCodeSchema = z.enum([
  'USD',
  'EUR',
  'GBP',
  'AED',
  'USDT',
  'BTC',
  'ETH',
  'TRY',
  'CHF',
  'IRR',
]);

export const quoteRequestSchema = z
  .object({
    fromCode: currencyCodeSchema,
    toCode: currencyCodeSchema,
    amount: z
      .string()
      .trim()
      .refine(isValidPositiveDecimal, { message: 'Amount must be a positive number' }),
  })
  .refine((data) => data.fromCode !== data.toCode, {
    message: 'Source and destination assets must be different',
    path: ['toCode'],
  });

export const confirmExchangeSchema = z.object({
  quoteId: z.string().min(4),
  idempotencyKey: z.string().min(8),
});

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(5, { message: 'Enter a valid mobile number or email address' }),
  password: z
    .string()
    .min(6, { message: 'Password must be at least 6 characters' }),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, { message: 'Enter your full name' }),
  identifier: z
    .string()
    .trim()
    .min(5, { message: 'Enter a valid mobile number or email address' }),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' }),
});

export const depositRequestSchema = z.object({
  assetCode: currencyCodeSchema,
  amount: z
    .string()
    .trim()
    .refine(isValidPositiveDecimal, { message: 'Enter a valid positive amount' }),
  channelType: z.enum(['fiat', 'crypto']).optional(),
  methodOrNetwork: z.string().trim().max(80).optional(),
  note: z.string().max(160).optional(),
});

export const withdrawalRequestSchema = z.object({
  assetCode: currencyCodeSchema,
  amount: z
    .string()
    .trim()
    .refine(isValidPositiveDecimal, { message: 'Enter a valid positive amount' }),
  channelType: z.enum(['fiat', 'crypto']).optional(),
  methodOrNetwork: z.string().trim().max(80).optional(),
  destinationLabel: z
    .string()
    .trim()
    .min(4, { message: 'Enter a valid destination label or reference' })
    .max(120),
});

export const savedAddressSchema = z.object({
  assetCode: currencyCodeSchema,
  label: z.string().trim().min(2, { message: 'Enter a label (at least 2 chars)' }).max(60),
  networkOrChannel: z.string().trim().min(2).max(60),
  addressFull: z
    .string()
    .trim()
    .min(6, { message: 'Enter a valid demo destination reference or address' })
    .max(120),
  category: z.enum(['fiat', 'crypto']),
});

export const savedAddressPatchSchema = z.object({
  id: z.string().min(2),
  label: z.string().trim().min(2, { message: 'Enter a label (at least 2 chars)' }).max(60),
});

export const favoriteToggleSchema = z.object({
  assetCode: currencyCodeSchema,
});

export const botConfigSchema = z.object({
  name: z.string().trim().min(2).max(60),
  pair: z.string().trim().min(5).max(16),
  schedule: z.enum(['daily', 'weekly', 'monthly']),
  amountPerCycle: z
    .string()
    .trim()
    .refine(isValidPositiveDecimal, { message: 'Enter a valid positive cycle amount' }),
  assetCode: currencyCodeSchema.optional(),
  mode: z.enum(['conservative', 'balanced']).optional(),
});

export const botStatusPatchSchema = z.object({
  id: z.string().min(2),
  action: z.enum(['toggle', 'pause', 'resume', 'terminate']).optional(),
});

export const poolConfigSchema = z.object({
  poolId: z.string().min(2),
  allocationAmount: z
    .string()
    .trim()
    .refine(isValidPositiveDecimal, { message: 'Enter a valid allocation amount' }),
  assetCode: currencyCodeSchema.optional(),
});

export const profileUpdateSchema = z.object({
  nameFa: z.string().trim().min(2).max(80),
  nameEn: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  phone: z.string().trim().min(8).max(20),
  nationalCode: z.string().trim().max(20).optional(),
  birthDate: z.string().trim().max(20).optional(),
  occupation: z.string().trim().max(80).optional(),
  avatarUrl: z.string().optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, { message: 'Current password must be at least 6 characters' }),
    newPassword: z.string().min(8, { message: 'New password must be at least 8 characters' }),
    confirmPassword: z.string().min(8, { message: 'Confirmation password must be at least 8 characters' }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New password and confirmation do not match',
    path: ['confirmPassword'],
  });

export const kycIdentitySchema = z.object({
  legalFirstName: z.string().trim().min(2).max(60),
  legalLastName: z.string().trim().min(2).max(60),
  fatherName: z.string().trim().min(2).max(60),
  nationalCode: z.string().trim().min(8).max(12),
  birthDate: z.string().trim().min(4).max(20),
  postalCode: z.string().trim().min(5).max(12),
  address: z.string().trim().min(6).max(200),
});

export const kycDocumentSchema = z.object({
  documentType: z.enum(['national_id', 'passport', 'birth_cert']),
  frontFilename: z.string().min(3),
  backFilename: z.string().optional(),
});

export const notificationPrefSchema = z.object({
  security: z.object({ inApp: z.boolean(), email: z.boolean(), sms: z.boolean() }),
  transactions: z.object({ inApp: z.boolean(), email: z.boolean(), sms: z.boolean() }),
  priceAlerts: z.object({ inApp: z.boolean(), email: z.boolean(), sms: z.boolean() }),
  announcements: z.object({ inApp: z.boolean(), email: z.boolean(), sms: z.boolean() }),
});

export const accountPrefSchema = z.object({
  language: z.enum(['fa', 'en']),
  theme: z.enum(['dark']),
  calendar: z.enum(['jalali', 'gregorian']),
  baseCurrency: z.enum(['IRR', 'USDT', 'USD']),
});

export const supportTicketSchema = z.object({
  subject: z.string().trim().min(4).max(120),
  category: z.enum([
    'exchange',
    'wallet',
    'kyc',
    'technical',
    'account',
    'bots',
    'pools',
    'other',
  ]),
  relatedTxRef: z.string().trim().max(48).optional(),
  attachmentName: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10).max(1000),
});

export const supportReplySchema = z.object({
  ticketId: z.string().min(2),
  action: z.enum(['reply', 'close']).default('reply'),
  message: z.string().trim().min(2).max(1000).optional(),
});

export const notificationPatchSchema = z.object({
  id: z.string().min(2).optional(),
});

