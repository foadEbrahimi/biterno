import Decimal from 'decimal.js';
import { formatDecimalDisplay, normalizeDecimalInput } from './decimal';
import type { Transaction, TransactionType } from '@/types/domain';

export type TransactionFilterCategory =
  | 'all'
  | 'convert'
  | 'deposit'
  | 'withdraw'
  | 'bot'
  | 'pool';

export interface TransactionFilterCriteria {
  readonly category: TransactionFilterCategory;
  readonly asset: string; // 'all' or asset token like 'USDT', 'IRR', 'BTC'
  readonly status: string; // 'all' | 'success' | 'pending' | 'failed' | 'cancelled'
  readonly query: string;
}

export interface TransactionSummaryMetrics {
  readonly total: number;
  readonly success: number;
  readonly pending: number;
  readonly failedOrCancelled: number;
}

export interface AllocationPreviewResult {
  readonly isValidPositive: boolean;
  readonly hasSufficientBalance: boolean;
  readonly remainingBalance: string;
  readonly formattedRemaining: string;
  readonly formattedAvailable: string;
  readonly formattedRequested: string;
}

export function calculateAllocationPreview(
  availableBalance: string,
  requestedAmount: string,
  precision = 2
): AllocationPreviewResult {
  const availClean = normalizeDecimalInput(availableBalance || '0');
  const reqClean = normalizeDecimalInput(requestedAmount || '0');

  let avail = new Decimal(0);
  try {
    avail = new Decimal(availClean || '0');
    if (!avail.isFinite() || avail.lt(0)) avail = new Decimal(0);
  } catch {
    avail = new Decimal(0);
  }

  let req = new Decimal(0);
  let isValidPositive = false;
  if (reqClean && /^\d+(\.\d+)?$/.test(reqClean)) {
    try {
      req = new Decimal(reqClean);
      isValidPositive = req.isFinite() && req.gt(0);
    } catch {
      isValidPositive = false;
    }
  }

  const hasSufficientBalance = isValidPositive && avail.gte(req);
  const remaining = isValidPositive
    ? Decimal.max(0, avail.minus(req))
    : avail;

  return {
    isValidPositive,
    hasSufficientBalance,
    remainingBalance: remaining.toDecimalPlaces(precision, Decimal.ROUND_DOWN).toFixed(precision),
    formattedRemaining: formatDecimalDisplay(remaining.toFixed(), precision),
    formattedAvailable: formatDecimalDisplay(avail.toFixed(), precision),
    formattedRequested: isValidPositive ? formatDecimalDisplay(req.toFixed(), precision) : '0',
  };
}

export function computeTransactionSummary(
  transactions: readonly Transaction[]
): TransactionSummaryMetrics {
  let success = 0;
  let pending = 0;
  let failedOrCancelled = 0;

  for (const tx of transactions) {
    if (tx.status === 'success') success += 1;
    else if (tx.status === 'pending') pending += 1;
    else if (tx.status === 'failed' || tx.status === 'cancelled') failedOrCancelled += 1;
  }

  return {
    total: transactions.length,
    success,
    pending,
    failedOrCancelled,
  };
}

export function matchesTransactionCategory(
  type: TransactionType,
  category: TransactionFilterCategory
): boolean {
  if (category === 'all') return true;
  if (category === 'convert') {
    return type === 'convert' || type === 'buy' || type === 'sell';
  }
  return type === category;
}

export function filterTransactions(
  transactions: readonly Transaction[],
  criteria: TransactionFilterCriteria
): Transaction[] {
  const q = criteria.query.trim().toLowerCase();
  const assetUpper = criteria.asset.trim().toUpperCase();

  return transactions.filter((tx) => {
    if (!matchesTransactionCategory(tx.type, criteria.category)) return false;

    if (criteria.status !== 'all' && tx.status !== criteria.status) {
      return false;
    }

    if (assetUpper !== 'ALL' && assetUpper !== '') {
      if (!tx.asset.toUpperCase().includes(assetUpper)) return false;
    }

    if (q) {
      const hay = `${tx.referenceCode} ${tx.titleFa} ${tx.titleEn} ${tx.asset}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });
}

export function paginateItems<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): {
  readonly items: readonly T[];
  readonly page: number;
  readonly totalPages: number;
  readonly startIndex: number;
  readonly endIndex: number;
  readonly totalItems: number;
} {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const startOffset = (safePage - 1) * safeSize;
  const slice = items.slice(startOffset, startOffset + safeSize);

  return {
    items: slice,
    page: safePage,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startOffset + 1,
    endIndex: totalItems === 0 ? 0 : startOffset + slice.length,
    totalItems,
  };
}

export type ReportTimeRange = '30d' | '90d';

export interface FinancialReportSummary {
  readonly range: ReportTimeRange;
  readonly depositsTomanDisplay: string;
  readonly withdrawalsTomanDisplay: string;
  readonly convertVolumeTomanDisplay: string;
  readonly chartPoints: string;
  readonly breakdown: readonly {
    readonly code: string;
    readonly pct: string;
  }[];
  readonly totalRecords: number;
  readonly successCount: number;
}

export function computeFinancialReportSummary(
  transactions: readonly Transaction[],
  range: ReportTimeRange
): FinancialReportSummary {
  const multiplier = range === '90d' ? new Decimal('2.4') : new Decimal('1');

  const baseDeposits = new Decimal('125000000').mul(multiplier);
  const baseWithdrawals = new Decimal('42500000').mul(multiplier);
  const baseConvert = new Decimal('210400000').mul(multiplier);

  const chartPoints =
    range === '90d'
      ? '10,145 100,122 200,104 300,114 400,78 500,56 590,38'
      : '10,130 100,115 200,122 300,88 400,96 500,68 590,54';

  const breakdown =
    range === '90d'
      ? [
          { code: 'IRR', pct: '48%' },
          { code: 'USDT', pct: '36%' },
          { code: 'BTC', pct: '16%' },
        ]
      : [
          { code: 'IRR', pct: '52%' },
          { code: 'USDT', pct: '34%' },
          { code: 'BTC', pct: '14%' },
        ];

  return {
    range,
    depositsTomanDisplay: formatDecimalDisplay(baseDeposits.toFixed(0), 0),
    withdrawalsTomanDisplay: formatDecimalDisplay(baseWithdrawals.toFixed(0), 0),
    convertVolumeTomanDisplay: formatDecimalDisplay(baseConvert.toFixed(0), 0),
    chartPoints,
    breakdown,
    totalRecords: transactions.length,
    successCount: transactions.filter((t) => t.status === 'success').length,
  };
}

