import { describe, expect, it } from 'vitest';
import {
  addDecimals,
  calculateExchangeQuote,
  formatDecimalDisplay,
  isValidPositiveDecimal,
  subtractDecimals,
} from '@/lib/finance/decimal';

describe('Decimal financial arithmetic', () => {
  it('computes USD to IRR instant conversion without floating point drift', () => {
    const result = calculateExchangeQuote({
      fromCode: 'USD',
      toCode: 'IRR',
      fromAmount: '2500',
      fromSellToman: '68650',
      toBuyToman: '1',
      feeRate: '0.002',
    });

    expect(result.grossAmount).toBe('171625000');
    expect(result.feeAmount).toBe('343250');
    expect(result.netAmount).toBe('171281750');
    expect(result.rate).toBe('68650');
  });

  it('preserves 8-decimal precision when converting USDT to BTC', () => {
    const result = calculateExchangeQuote({
      fromCode: 'USDT',
      toCode: 'BTC',
      fromAmount: '1000',
      fromSellToman: '68510',
      toBuyToman: '5980000000',
      feeRate: '0.002',
    });

    expect(result.grossAmount).toMatch(/^\d+\.\d{8}$/);
    expect(result.netAmount).toMatch(/^\d+\.\d{8}$/);
    expect(Number(result.netAmount)).toBeGreaterThan(0);
    expect(Number(result.netAmount)).toBeLessThan(Number(result.grossAmount));
  });

  it('rejects zero, negative, and same-asset quotes', () => {
    expect(() =>
      calculateExchangeQuote({
        fromCode: 'USD',
        toCode: 'IRR',
        fromAmount: '0',
        fromSellToman: '68650',
        toBuyToman: '1',
      })
    ).toThrow();

    expect(() =>
      calculateExchangeQuote({
        fromCode: 'USD',
        toCode: 'USD',
        fromAmount: '100',
        fromSellToman: '68650',
        toBuyToman: '68200',
      })
    ).toThrow();
  });

  it('validates positive decimals and formats grouped numbers', () => {
    expect(isValidPositiveDecimal('1,250.50')).toBe(true);
    expect(isValidPositiveDecimal('0')).toBe(false);
    expect(isValidPositiveDecimal('-12')).toBe(false);
    expect(isValidPositiveDecimal('abc')).toBe(false);

    expect(formatDecimalDisplay('128450000', 0)).toBe('128,450,000');
    expect(addDecimals('0.1', '0.2', 2)).toBe('0.3');
    expect(subtractDecimals('10', '15', 2)).toBe('0');
  });
});
