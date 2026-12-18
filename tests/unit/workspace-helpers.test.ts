import { describe, expect, it } from 'vitest';
import { computeFinancialReportSummary } from '@/lib/finance/dashboard-metrics';
import {
  computeReferralMetrics,
  filterHelpArticles,
  filterNotifications,
  filterSupportTickets,
} from '@/lib/support/workspace-helpers';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import {
  SEED_NOTIFICATIONS,
  SEED_REFERRALS,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
} from '@/server/repositories/mock-data';

describe('Financial reports & Support/Notifications/Help pure helpers', () => {
  it('computes decimal-exact 30d and 90d financial report summaries', () => {
    const r30 = computeFinancialReportSummary(SEED_TRANSACTIONS, '30d');
    const r90 = computeFinancialReportSummary(SEED_TRANSACTIONS, '90d');

    expect(r30.depositsTomanDisplay).toBe('125,000,000');
    expect(r30.withdrawalsTomanDisplay).toBe('42,500,000');
    expect(r30.convertVolumeTomanDisplay).toBe('210,400,000');
    expect(r30.breakdown).toHaveLength(3);

    expect(r90.depositsTomanDisplay).toBe('300,000,000');
    expect(r90.withdrawalsTomanDisplay).toBe('102,000,000');
    expect(r90.convertVolumeTomanDisplay).toBe('504,960,000');
    expect(r90.chartPoints).not.toBe(r30.chartPoints);
  });

  it('filters notifications across categories cleanly', () => {
    expect(filterNotifications(SEED_NOTIFICATIONS, 'all')).toHaveLength(
      SEED_NOTIFICATIONS.length
    );

    const security = filterNotifications(SEED_NOTIFICATIONS, 'security');
    expect(security.length).toBeGreaterThan(0);
    expect(security.every((n) => n.category === 'security')).toBe(true);
  });

  it('filters support tickets by status and search query', () => {
    const answered = filterSupportTickets(SEED_TICKETS, { status: 'answered', query: '' });
    expect(answered.length).toBeGreaterThan(0);
    expect(answered.every((t) => t.status === 'answered')).toBe(true);

    const byId = filterSupportTickets(SEED_TICKETS, { status: 'all', query: 'tk-demo-101' });
    expect(byId).toHaveLength(1);
    expect(byId[0].category).toBe('account');
  });

  it('filters bilingual help center articles by topic and keyword', () => {
    const dictEn = getDictionary('en');
    const articles = dictEn.dashboard.helpCenter.articles;

    const exchangeMatches = filterHelpArticles(articles, {
      query: 'instant exchange',
      topicId: 'all',
    });
    expect(exchangeMatches.some((a) => a.id === 'art-instant-exchange')).toBe(true);

    const topicFiltered = filterHelpArticles(articles, { query: '', topicId: 'pools' });
    expect(topicFiltered).toHaveLength(1);
    expect(topicFiltered[0].id).toBe('art-pools-guide');

    expect(filterHelpArticles(articles, { query: 'nonexistent-xyz', topicId: 'all' })).toHaveLength(
      0
    );
  });

  it('computes referral metrics totals accurately', () => {
    const summary = computeReferralMetrics(SEED_REFERRALS);
    expect(summary).toEqual({ totalInvited: 12, signedUp: 8, eligible: 5 });
    expect(computeReferralMetrics([])).toEqual({ totalInvited: 0, signedUp: 0, eligible: 0 });
  });
});
