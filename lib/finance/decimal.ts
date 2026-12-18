import Decimal from 'decimal.js';
import type { CurrencyCode } from '@/types/domain';

Decimal.set({
  precision: 28,
  rounding: Decimal.ROUND_HALF_UP,
});

export const ASSET_PRECISION: Record<CurrencyCode, number> = {
  IRR: 0,
  USD: 2,
  EUR: 2,
  GBP: 2,
  AED: 2,
  TRY: 2,
  CHF: 2,
  USDT: 2,
  ETH: 6,
  BTC: 8,
};

export const DEMO_PLATFORM_FEE_RATE = '0.002'; // 0.2% illustrative demo fee

export interface QuoteCalculationInput {
  readonly fromCode: CurrencyCode;
  readonly toCode: CurrencyCode;
  readonly fromAmount: string;
  readonly fromSellToman: string;
  readonly toBuyToman: string;
  readonly feeRate?: string;
}

export interface QuoteCalculationResult {
  readonly rate: string;
  readonly grossAmount: string;
  readonly feeRate: string;
  readonly feeAmount: string;
  readonly netAmount: string;
  readonly feeInToman: string;
}

export function isValidPositiveDecimal(value: string): boolean {
  const trimmed = value.trim().replace(/,/g, '');
  if (!trimmed || !/^\d+(\.\d+)?$/.test(trimmed)) return false;
  try {
    const d = new Decimal(trimmed);
    return d.isFinite() && d.gt(0);
  } catch {
    return false;
  }
}

export function normalizeDecimalInput(value: string): string {
  return value.trim().replace(/,/g, '');
}

/**
 * Computes instant exchange quote using Decimal arithmetic.
 * Intermediate steps preserve full 28-digit precision; rounding happens
 * strictly at final output serialization per target currency precision.
 */
export function calculateExchangeQuote(
  input: QuoteCalculationInput
): QuoteCalculationResult {
  const amount = new Decimal(normalizeDecimalInput(input.fromAmount));
  if (!amount.isFinite() || amount.lte(0)) {
    throw new Error('Amount must be greater than zero');
  }
  if (input.fromCode === input.toCode) {
    throw new Error('Source and destination currencies must differ');
  }

  const fromTomanRate = new Decimal(input.fromSellToman);
  const toTomanRate = new Decimal(input.toBuyToman);
  if (fromTomanRate.lte(0) || toTomanRate.lte(0)) {
    throw new Error('Invalid currency reference rate');
  }

  const feeRate = new Decimal(input.feeRate ?? DEMO_PLATFORM_FEE_RATE);
  const targetPrecision = ASSET_PRECISION[input.toCode];

  // Conversion rate: 1 unit of fromCode -> X units of toCode
  const conversionRate = fromTomanRate.div(toTomanRate);
  const gross = amount.mul(conversionRate);
  const fee = gross.mul(feeRate);
  const net = gross.minus(fee);

  const feeInToman = fee.mul(toTomanRate).toDecimalPlaces(0, Decimal.ROUND_HALF_UP);

  return {
    rate: conversionRate.toDecimalPlaces(
      input.toCode === 'IRR' ? 0 : Math.max(targetPrecision, 4),
      Decimal.ROUND_HALF_UP
    ).toFixed(),
    grossAmount: gross.toDecimalPlaces(targetPrecision, Decimal.ROUND_DOWN).toFixed(targetPrecision),
    feeRate: feeRate.toFixed(),
    feeAmount: fee.toDecimalPlaces(targetPrecision, Decimal.ROUND_UP).toFixed(targetPrecision),
    netAmount: Decimal.max(0, net)
      .toDecimalPlaces(targetPrecision, Decimal.ROUND_DOWN)
      .toFixed(targetPrecision),
    feeInToman: feeInToman.toFixed(0),
  };
}

export function formatDecimalDisplay(
  value: string | number,
  decimals?: number
): string {
  try {
    const d = new Decimal(String(value).replace(/,/g, ''));
    if (!d.isFinite()) return '0';
    const fixed =
      typeof decimals === 'number'
        ? d.toDecimalPlaces(decimals, Decimal.ROUND_DOWN).toFixed(decimals)
        : d.toString();
    const [intPart, fracPart] = fixed.split('.');
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return fracPart !== undefined ? `${grouped}.${fracPart}` : grouped;
  } catch {
    return '0';
  }
}

export function addDecimals(a: string, b: string, precision = 8): string {
  return new Decimal(a || '0')
    .plus(new Decimal(b || '0'))
    .toDecimalPlaces(precision, Decimal.ROUND_HALF_UP)
    .toFixed();
}

export function subtractDecimals(a: string, b: string, precision = 8): string {
  const res = new Decimal(a || '0').minus(new Decimal(b || '0'));
  return Decimal.max(0, res).toDecimalPlaces(precision, Decimal.ROUND_HALF_UP).toFixed();
}
