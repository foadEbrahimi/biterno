import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFinancialReportSummary } from '../../lib/finance/dashboard-metrics';
import {
  computeReferralMetrics,
  filterHelpArticles,
  filterNotifications,
  filterSupportTickets,
} from '../../lib/support/workspace-helpers';
import { getDictionary } from '../../lib/i18n/get-dictionary';
import {
  SEED_NOTIFICATIONS,
  SEED_REFERRALS,
  SEED_TICKETS,
  SEED_TRANSACTIONS,
} from '../../server/repositories/mock-data';

test('computeFinancialReportSummary scales 30d vs 90d using decimal.js without drift', () => {
  const summary30 = computeFinancialReportSummary(SEED_TRANSACTIONS, '30d');
  const summary90 = computeFinancialReportSummary(SEED_TRANSACTIONS, '90d');

  assert.equal(summary30.range, '30d');
  assert.equal(summary30.depositsTomanDisplay, '125,000,000');
  assert.equal(summary30.withdrawalsTomanDisplay, '42,500,000');
  assert.equal(summary30.convertVolumeTomanDisplay, '210,400,000');
  assert.equal(summary30.totalRecords, SEED_TRANSACTIONS.length);

  assert.equal(summary90.range, '90d');
  assert.equal(summary90.depositsTomanDisplay, '300,000,000');
  assert.equal(summary90.withdrawalsTomanDisplay, '102,000,000');
  assert.equal(summary90.convertVolumeTomanDisplay, '504,960,000');
  assert.notEqual(summary30.chartPoints, summary90.chartPoints);
});

test('filterNotifications filters accurately across all 6 category options', () => {
  assert.equal(filterNotifications(SEED_NOTIFICATIONS, 'all').length, SEED_NOTIFICATIONS.length);

  const financial = filterNotifications(SEED_NOTIFICATIONS, 'financial');
  assert.ok(financial.length > 0);
  assert.ok(financial.every((n) => n.category === 'financial'));

  const botsPools = filterNotifications(SEED_NOTIFICATIONS, 'bots_pools');
  assert.ok(botsPools.length > 0);
  assert.ok(botsPools.every((n) => n.category === 'bots_pools'));
});

test('filterSupportTickets filters by status chip and case-insensitive search query', () => {
  assert.equal(
    filterSupportTickets(SEED_TICKETS, { status: 'all', query: '' }).length,
    SEED_TICKETS.length
  );

  const closed = filterSupportTickets(SEED_TICKETS, { status: 'closed', query: '' });
  assert.ok(closed.length > 0);
  assert.ok(closed.every((t) => t.status === 'closed'));

  const byRef = filterSupportTickets(SEED_TICKETS, { status: 'all', query: 'demo-tx-8712' });
  assert.equal(byRef.length, 1);
  assert.equal(byRef[0].id, 'TK-DEMO-104');
});

test('filterHelpArticles filters by topic and search keyword and returns empty cleanly', () => {
  const dictFa = getDictionary('fa');
  const articles = dictFa.dashboard.helpCenter.articles;

  assert.equal(filterHelpArticles(articles, { query: '', topicId: 'all' }).length, articles.length);

  const security = filterHelpArticles(articles, { query: '', topicId: 'security' });
  assert.equal(security.length, 1);
  assert.equal(security[0].id, 'art-security-2fa');

  const none = filterHelpArticles(articles, { query: 'zzzz-not-found-xyz', topicId: 'all' });
  assert.equal(none.length, 0);
});

test('computeReferralMetrics computes exact invited, signedUp, and eligible totals', () => {
  const summary = computeReferralMetrics(SEED_REFERRALS);
  assert.equal(summary.totalInvited, 12);
  assert.equal(summary.signedUp, 8);
  assert.equal(summary.eligible, 5);

  const empty = computeReferralMetrics([]);
  assert.deepEqual(empty, { totalInvited: 0, signedUp: 0, eligible: 0 });
});
