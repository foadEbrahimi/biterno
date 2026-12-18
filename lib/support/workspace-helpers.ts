import type {
  NotificationCategory,
  NotificationItem,
  ReferralMetricsSummary,
  ReferralRecord,
  SupportTicket,
  SupportTicketStatus,
} from '@/types/domain';

export type NotificationFilterCategory = 'all' | NotificationCategory;
export type TicketStatusFilter = 'all' | SupportTicketStatus;

export interface HelpArticleItem {
  readonly id: string;
  readonly topicId: string;
  readonly topicLabel: string;
  readonly title: string;
  readonly summary: string;
  readonly updatedAt: string;
  readonly steps: readonly string[];
  readonly relatedIds: readonly string[];
  readonly featured?: boolean;
  readonly popularQuestion?: string;
}

export function filterNotifications(
  notifications: readonly NotificationItem[],
  category: NotificationFilterCategory
): NotificationItem[] {
  if (category === 'all') return [...notifications];
  return notifications.filter((n) => (n.category ?? 'announcements') === category);
}

export function filterSupportTickets(
  tickets: readonly SupportTicket[],
  criteria: {
    readonly status: TicketStatusFilter;
    readonly query: string;
  }
): SupportTicket[] {
  const q = criteria.status === 'all' ? criteria.query.trim().toLowerCase() : criteria.query.trim().toLowerCase();
  return tickets.filter((t) => {
    if (criteria.status !== 'all' && t.status !== criteria.status) {
      return false;
    }
    if (q) {
      const hay = `${t.id} ${t.subject} ${t.category} ${t.relatedTxRef ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function filterHelpArticles(
  articles: readonly HelpArticleItem[],
  criteria: {
    readonly query: string;
    readonly topicId: string;
  }
): HelpArticleItem[] {
  const q = criteria.query.trim().toLowerCase();
  const topic = criteria.topicId.trim();
  return articles.filter((a) => {
    if (topic && topic !== 'all' && a.topicId !== topic) {
      return false;
    }
    if (q) {
      const hay = `${a.title} ${a.summary} ${a.topicLabel} ${a.popularQuestion ?? ''} ${a.steps.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function computeReferralMetrics(records: readonly ReferralRecord[]): ReferralMetricsSummary {
  let signedUp = 0;
  let eligible = 0;
  for (const r of records) {
    if (r.inviteStatus === 'signed_up') {
      signedUp += 1;
    }
    if (r.eligibilityStatus === 'eligible') {
      eligible += 1;
    }
  }
  return {
    totalInvited: records.length,
    signedUp,
    eligible,
  };
}
