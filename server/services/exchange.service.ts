import crypto from 'node:crypto';
import Decimal from 'decimal.js';
import {
  ASSET_PRECISION,
  calculateExchangeQuote,
  DEMO_PLATFORM_FEE_RATE,
  normalizeDecimalInput,
} from '@/lib/finance/decimal';
import {
  mockExchangeRepository,
  mockMarketRepository,
  mockWalletRepository,
} from '@/server/repositories/mock-repositories';
import type { CurrencyCode, ExchangeConfirmation, ExchangeQuote } from '@/types/domain';

export const QUOTE_TTL_MS = 60_000; // 60 seconds validity window

export class ExchangeServiceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 400
  ) {
    super(message);
  }
}

export class ExchangeService {
  async createQuote(input: {
    fromCode: CurrencyCode;
    toCode: CurrencyCode;
    amount: string;
  }): Promise<ExchangeQuote> {
    if (input.fromCode === input.toCode) {
      throw new ExchangeServiceError(
        'SAME_ASSET',
        'Source and destination assets must differ',
        400
      );
    }

    const fromCurrency = await mockMarketRepository.getCurrencyByCode(input.fromCode);
    const toCurrency = await mockMarketRepository.getCurrencyByCode(input.toCode);

    if (!fromCurrency || !toCurrency) {
      throw new ExchangeServiceError('ASSET_NOT_FOUND', 'Supported asset not found', 404);
    }

    const normalizedAmount = normalizeDecimalInput(input.amount);
    const amountDec = new Decimal(normalizedAmount);
    if (!amountDec.isFinite() || amountDec.lte(0)) {
      throw new ExchangeServiceError('INVALID_AMOUNT', 'Amount must be positive', 400);
    }

    const calc = calculateExchangeQuote({
      fromCode: input.fromCode,
      toCode: input.toCode,
      fromAmount: normalizedAmount,
      fromSellToman: fromCurrency.sellToman,
      toBuyToman: toCurrency.buyToman,
      feeRate: DEMO_PLATFORM_FEE_RATE,
    });

    const quote: ExchangeQuote = {
      quoteId: `qt-${crypto.randomUUID().slice(0, 12)}`,
      fromCode: input.fromCode,
      toCode: input.toCode,
      fromAmount: amountDec.toFixed(ASSET_PRECISION[input.fromCode]),
      rate: calc.rate,
      grossAmount: calc.grossAmount,
      feeRate: calc.feeRate,
      feeAmount: calc.feeAmount,
      netAmount: calc.netAmount,
      feeInToman: calc.feeInToman,
      expiresAt: Date.now() + QUOTE_TTL_MS,
      status: 'active',
      isDemo: true,
    };

    await mockExchangeRepository.saveQuote(quote);
    return quote;
  }

  async confirmQuote(input: {
    quoteId: string;
    idempotencyKey: string;
  }): Promise<ExchangeConfirmation> {
    // 1. Idempotency check
    const existing = await mockExchangeRepository.getConfirmationByIdempotencyKey(
      input.idempotencyKey
    );
    if (existing) {
      return existing;
    }

    // 2. Lookup server-stored quote
    const quote = await mockExchangeRepository.getQuote(input.quoteId);
    if (!quote) {
      throw new ExchangeServiceError('QUOTE_NOT_FOUND', 'Quote not found', 404);
    }

    if (quote.status === 'confirmed') {
      throw new ExchangeServiceError(
        'QUOTE_ALREADY_CONFIRMED',
        'This quote has already been executed',
        409
      );
    }

    if (Date.now() > quote.expiresAt || quote.status === 'expired') {
      throw new ExchangeServiceError(
        'QUOTE_EXPIRED',
        'Quote has expired; request a new quote',
        410
      );
    }

    // 3. Recompute server-side to guarantee integrity
    const fromCurrency = await mockMarketRepository.getCurrencyByCode(quote.fromCode);
    const toCurrency = await mockMarketRepository.getCurrencyByCode(quote.toCode);
    if (!fromCurrency || !toCurrency) {
      throw new ExchangeServiceError('ASSET_NOT_FOUND', 'Asset metadata missing', 404);
    }

    const recalculated = calculateExchangeQuote({
      fromCode: quote.fromCode,
      toCode: quote.toCode,
      fromAmount: quote.fromAmount,
      fromSellToman: fromCurrency.sellToman,
      toBuyToman: toCurrency.buyToman,
      feeRate: quote.feeRate,
    });

    // 4. Update demo wallet balances atomically
    await mockWalletRepository.updateBalance(quote.fromCode, (prev) => {
      const currentAvail = new Decimal(prev.available || '0');
      const spend = new Decimal(quote.fromAmount);
      const nextAvail = currentAvail.gte(spend)
        ? currentAvail.minus(spend)
        : currentAvail;
      return {
        ...prev,
        available: nextAvail.toFixed(ASSET_PRECISION[quote.fromCode]),
      };
    });

    await mockWalletRepository.updateBalance(quote.toCode, (prev) => {
      const currentAvail = new Decimal(prev.available || '0');
      const credit = new Decimal(recalculated.netAmount);
      return {
        ...prev,
        available: currentAvail.plus(credit).toFixed(ASSET_PRECISION[quote.toCode]),
      };
    });

    const txId = `tx-${crypto.randomUUID().slice(0, 8)}`;
    const refCode = `BT-DEMO-${Math.floor(10000 + Math.random() * 89999)}`;
    const nowIso = new Date().toISOString();

    await mockWalletRepository.prependTransaction({
      id: txId,
      type: 'convert',
      titleFa: `تبدیل فوری ${quote.fromCode} به ${quote.toCode} (دمو)`,
      titleEn: `Instant Convert ${quote.fromCode} to ${quote.toCode} (Demo)`,
      asset: `${quote.fromCode} → ${quote.toCode}`,
      amountDisplay: `${recalculated.netAmount} ${quote.toCode}`,
      dateFa: 'هم‌اکنون (دمو)',
      dateEn: 'Just now (Demo)',
      status: 'success',
      referenceCode: refCode,
      isDemo: true,
    });

    await mockExchangeRepository.markQuoteConfirmed(quote.quoteId);

    const confirmation: ExchangeConfirmation = {
      transactionId: txId,
      quoteId: quote.quoteId,
      fromCode: quote.fromCode,
      toCode: quote.toCode,
      fromAmount: quote.fromAmount,
      netAmount: recalculated.netAmount,
      feeAmount: recalculated.feeAmount,
      executedAt: nowIso,
      status: 'simulated_settled',
      isDemo: true,
    };

    await mockExchangeRepository.saveConfirmation(input.idempotencyKey, confirmation);
    return confirmation;
  }
}

export const exchangeService = new ExchangeService();
