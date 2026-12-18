'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Copy,
  History,
  Share2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { computeReferralMetrics } from '@/lib/support/workspace-helpers';
import type { Dictionary } from '@/messages';
import type { Locale, ReferralRecord, User } from '@/types/domain';

type ReferralSubView = 'overview' | 'history';
type HistoryPreviewState = 'list' | 'empty';

export function DashboardReferralModule({
  locale,
  dict,
  user,
  referrals = [],
}: {
  locale: Locale;
  dict: Dictionary;
  user: User;
  referrals?: readonly ReferralRecord[];
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.referralCenter;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const [subView, setSubView] = useState<ReferralSubView>('overview');
  const [historyState, setHistoryState] = useState<HistoryPreviewState>('list');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const referralCode = user.referralCode || 'DEMO-REF-8492';
  const inviteLink = `https://biterno.app/ref/${referralCode}`;

  const metrics = useMemo(() => computeReferralMetrics(referrals), [referrals]);

  const handleCopy = (value: string) => {
    void navigator.clipboard?.writeText(value);
    setToastMsg(copy.copiedToast);
  };

  if (subView === 'history') {
    const visibleRecords = historyState === 'empty' ? [] : referrals;

    return (
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView('overview')}
              aria-label={copy.history.backAria}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-brand-text">{copy.history.title}</h2>
              <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-surface p-1">
            <button
              type="button"
              onClick={() => setHistoryState('list')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                historyState === 'list'
                  ? 'bg-brand-lime text-brand-on-lime'
                  : 'text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {copy.history.stateList}
            </button>
            <button
              type="button"
              onClick={() => setHistoryState('empty')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                historyState === 'empty'
                  ? 'bg-brand-lime text-brand-on-lime'
                  : 'text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {copy.history.stateEmpty}
            </button>
          </div>
        </div>

        {visibleRecords.length === 0 ? (
          <section className="flex flex-col items-center gap-3 rounded-2xl border border-brand-border bg-brand-surface p-10 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-elevated text-brand-text-muted">
              <UserPlus className="h-6 w-6" />
            </span>
            <h3 className="text-base font-bold text-brand-text">{copy.history.emptyTitle}</h3>
            <p className="max-w-md text-xs text-brand-text-muted">{copy.history.emptyDesc}</p>
          </section>
        ) : (
          <>
            {/* Desktop Table */}
            <section className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-surface md:block">
              <Table>
                <TableHeader>
                  <tr>
                    <TableHead>{copy.history.colMaskedUser}</TableHead>
                    <TableHead>{copy.history.colSignupDate}</TableHead>
                    <TableHead>{copy.history.colInviteStatus}</TableHead>
                    <TableHead>{copy.history.colEligibility}</TableHead>
                    <TableHead>{copy.history.colRewardStatus}</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {visibleRecords.map((rec) => {
                    const inviteVariant =
                      rec.inviteStatus === 'signed_up'
                        ? ('positive' as const)
                        : rec.inviteStatus === 'pending_review'
                          ? ('warning' as const)
                          : ('muted' as const);
                    return (
                      <TableRow key={rec.id}>
                        <TableCell className="font-mono text-xs font-semibold text-brand-text" dir="ltr">
                          {rec.maskedUserId}
                        </TableCell>
                        <TableCell className="font-mono text-xs text-brand-text-muted tabular-nums">
                          {isRtl ? rec.signupDateFa : rec.signupDateEn}
                        </TableCell>
                        <TableCell>
                          <Badge variant={inviteVariant}>
                            {copy.history.inviteStatus[rec.inviteStatus]}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {rec.eligibilityStatus === 'eligible' ? (
                            <span className="inline-flex items-center rounded-full bg-brand-soft-light px-2.5 py-0.5 text-xs font-semibold text-brand-on-lime">
                              {copy.history.eligibilityStatus.eligible}
                            </span>
                          ) : (
                            <span className="text-xs text-brand-text-muted">
                              {copy.history.eligibilityStatus[rec.eligibilityStatus]}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {rec.rewardStatus === 'recorded_demo' ? (
                            <Badge variant="muted">
                              {copy.history.rewardStatus.recorded_demo}
                            </Badge>
                          ) : (
                            <span className="text-xs text-brand-text-muted">
                              {copy.history.rewardStatus[rec.rewardStatus]}
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </section>

            {/* Mobile Compact Referral Cards */}
            <section className="flex flex-col divide-y divide-brand-border rounded-2xl border border-brand-border bg-brand-surface md:hidden">
              {visibleRecords.map((rec) => {
                const inviteVariant =
                  rec.inviteStatus === 'signed_up'
                    ? ('positive' as const)
                    : rec.inviteStatus === 'pending_review'
                      ? ('warning' as const)
                      : ('muted' as const);
                return (
                  <div key={rec.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="flex flex-col gap-1 min-w-0">
                      <span className="font-mono text-xs font-bold text-brand-text" dir="ltr">
                        {rec.maskedUserId}
                      </span>
                      <span className="text-xs text-brand-text-muted tabular-nums">
                        {isRtl ? rec.signupDateFa : rec.signupDateEn} •{' '}
                        {copy.history.eligibilityStatus[rec.eligibilityStatus]}
                      </span>
                    </div>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant={inviteVariant}>
                        {copy.history.inviteStatus[rec.inviteStatus]}
                      </Badge>
                      <span className="text-[11px] text-brand-text-muted">
                        {copy.history.rewardStatus[rec.rewardStatus]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
          <p className="mt-1 text-xs text-brand-text-muted">{copy.subtitle}</p>
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={() => setSubView('history')}>
          <History className="h-4 w-4" />
          <span>{copy.historyBtn}</span>
        </Button>
      </div>

      {/* Hero Section */}
      <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-surface to-brand-bg p-6 lg:grid-cols-12 shadow-lg">
        <div className="flex flex-col gap-2.5 lg:col-span-7">
          <span className="self-start rounded-full bg-brand-elevated px-3 py-1 text-xs font-semibold text-brand-lime">
            {copy.programBadge}
          </span>
          <h3 className="text-xl font-bold text-brand-text md:text-2xl">{copy.heroTitle}</h3>
          <p className="text-sm leading-6 text-brand-text-muted">{copy.heroSubtitle}</p>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-elevated p-4 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-bg px-3 py-2">
            <span className="font-mono text-sm font-bold text-brand-text" dir="ltr">
              {referralCode}
            </span>
            <Button
              type="button"
              variant="lime"
              size="sm"
              onClick={() => handleCopy(referralCode)}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copy.copyCodeBtn}</span>
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-bg px-3 py-2">
            <span className="truncate font-mono text-xs text-brand-text-muted" dir="ltr">
              {inviteLink}
            </span>
            <Button
              type="button"
              variant="lime"
              size="sm"
              onClick={() => handleCopy(inviteLink)}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>{copy.copyLinkBtn}</span>
            </Button>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="w-full"
            onClick={() => handleCopy(inviteLink)}
          >
            <Share2 className="h-4 w-4" />
            <span>{copy.shareBtn}</span>
          </Button>
        </div>
      </section>

      {toastMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-brand-success/40 bg-positive-surface px-4 py-3 text-xs font-semibold text-brand-success"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* 4 Metrics Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-text-muted">
              {copy.metrics.totalInvited}
            </span>
            <Users className="h-4 w-4 text-brand-text-muted" />
          </div>
          <span className="font-mono text-2xl font-bold text-brand-text tabular-nums" dir="ltr">
            {metrics.totalInvited}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-text-muted">
              {copy.metrics.signedUp}
            </span>
            <UserPlus className="h-4 w-4 text-brand-text-muted" />
          </div>
          <span className="font-mono text-2xl font-bold text-brand-text tabular-nums" dir="ltr">
            {metrics.signedUp}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-text-muted">
              {copy.metrics.eligible}
            </span>
            <UserCheck className="h-4 w-4 text-brand-lime" />
          </div>
          <span className="font-mono text-2xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {metrics.eligible}
          </span>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-brand-text-muted">
              {copy.metrics.rewardSummaryLabel}
            </span>
            <Award className="h-4 w-4 text-brand-text-muted" />
          </div>
          <span className="mt-0.5 text-sm font-semibold text-brand-text-muted">
            {copy.metrics.rewardConfigurable}
          </span>
        </div>
      </section>
    </div>
  );
}
