import { describe, expect, it } from 'vitest';
import {
  calculateAllocationPreview,
  computeTransactionSummary,
  filterTransactions,
  matchesTransactionCategory,
  paginateItems,
} from '@/lib/finance/dashboard-metrics';
import { SEED_TRANSACTIONS } from '@/server/repositories/mock-data';

describe('Dashboard finance metrics & filtering helpers', () => {
  it('computes decimal-safe allocation preview and insufficient balance check', () => {
    const ok = calculateAllocationPreview('620.00', '200.50', 2);
    expect(ok.isValidPositive).toBe(true);
    expect(ok.hasSufficientBalance).toBe(true);
    expect(ok.remainingBalance).toBe('419.50');
    expect(ok.formattedRequested).toBe('200.50');

    const over = calculateAllocationPreview('620.00', '900.00', 2);
    expect(over.isValidPositive).toBe(true);
    expect(over.hasSufficientBalance).toBe(false);
    expect(over.remainingBalance).toBe('0.00');

    const invalid = calculateAllocationPreview('620.00', '-10', 2);
    expect(invalid.isValidPositive).toBe(false);
    expect(invalid.hasSufficientBalance).toBe(false);
    expect(invalid.remainingBalance).toBe('620.00');
  });

  it('computes accurate KPI summary counts from transactions', () => {
    const summary = computeTransactionSummary(SEED_TRANSACTIONS);
    expect(summary.total).toBe(SEED_TRANSACTIONS.length);
    expect(summary.success).toBeGreaterThanOrEqual(4);
    expect(summary.pending).toBeGreaterThanOrEqual(1);
    expect(summary.failedOrCancelled).toBeGreaterThanOrEqual(2);
    expect(summary.success + summary.pending + summary.failedOrCancelled).toBe(
      summary.total
    );
  });

  it('filters transactions by category, asset, status, and tracking query', () => {
    expect(matchesTransactionCategory('buy', 'convert')).toBe(true);
    expect(matchesTransactionCategory('bot', 'bot')).toBe(true);
    expect(matchesTransactionCategory('pool', 'bot')).toBe(false);

    const botsOnly = filterTransactions(SEED_TRANSACTIONS, {
      category: 'bot',
      asset: 'all',
      status: 'all',
      query: '',
    });
    expect(botsOnly.length).toBeGreaterThan(0);
    expect(botsOnly.every((t) => t.type === 'bot')).toBe(true);

    const cancelledPools = filterTransactions(SEED_TRANSACTIONS, {
      category: 'pool',
      asset: 'USDT',
      status: 'cancelled',
      query: '8509',
    });
    expect(cancelledPools).toHaveLength(1);
    expect(cancelledPools[0].referenceCode).toBe('DEMO-TX-8509');
  });

  it('paginates lists accurately across pages and clamps out-of-range page numbers', () => {
    const p1 = paginateItems(SEED_TRANSACTIONS, 1, 5);
    expect(p1.page).toBe(1);
    expect(p1.totalPages).toBe(2);
    expect(p1.startIndex).toBe(1);
    expect(p1.endIndex).toBe(5);
    expect(p1.items).toHaveLength(5);

    const p2 = paginateItems(SEED_TRANSACTIONS, 2, 5);
    expect(p2.page).toBe(2);
    expect(p2.startIndex).toBe(6);
    expect(p2.endIndex).toBe(SEED_TRANSACTIONS.length);
    expect(p2.items).toHaveLength(SEED_TRANSACTIONS.length - 5);

    const empty = paginateItems([], 3, 5);
    expect(empty.totalItems).toBe(0);
    expect(empty.startIndex).toBe(0);
    expect(empty.endIndex).toBe(0);
    expect(empty.totalPages).toBe(1);
  });
});
