'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  BellOff,
  Bot,
  Check,
  Copy,
  Info,
  Megaphone,
  Shield,
  Wallet,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  filterNotifications,
  type NotificationFilterCategory,
} from '@/lib/support/workspace-helpers';
import type { Dictionary } from '@/messages';
import type { Locale, NotificationCategory, NotificationItem } from '@/types/domain';
import type { DashboardTab } from './types';

type NotificationsPreviewMode = 'list' | 'empty' | 'loading';

function getCategoryIcon(category?: NotificationCategory) {
  switch (category) {
    case 'trades':
      return ArrowLeftRight;
    case 'security':
      return Shield;
    case 'financial':
      return Wallet;
    case 'bots_pools':
      return Bot;
    case 'announcements':
    default:
      return Megaphone;
  }
}

export function DashboardNotificationsView({
  locale,
  dict,
  notifications,
  initialNotificationId,
  onUpdated,
  onViewTransaction,
  onNavigateTab,
  referralCode,
}: {
  locale: Locale;
  dict: Dictionary;
  notifications: readonly NotificationItem[];
  initialNotificationId?: string | null;
  onUpdated: () => Promise<void>;
  onViewTransaction: (txRef?: string) => void;
  onNavigateTab?: (tab: DashboardTab) => void;
  referralCode?: string;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.notificationsCenter;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const initialSelected = useMemo(
    () =>
      initialNotificationId
        ? notifications.find((n) => n.id === initialNotificationId) ?? null
        : null,
    [initialNotificationId, notifications]
  );

  const [previewMode, setPreviewMode] = useState<NotificationsPreviewMode>('list');
  const [categoryFilter, setCategoryFilter] = useState<NotificationFilterCategory>('all');
  const [selectedId, setSelectedId] = useState<string | null>(initialSelected?.id ?? null);
  const [localReadIds, setLocalReadIds] = useState<Record<string, boolean>>({});
  const [allMarkedRead, setAllMarkedRead] = useState(false);
  const [copiedMobileRef, setCopiedMobileRef] = useState(false);

  const selectedNotification = useMemo(
    () => (selectedId ? notifications.find((n) => n.id === selectedId) ?? null : null),
    [notifications, selectedId]
  );

  const filtered = useMemo(
    () => filterNotifications(notifications, categoryFilter),
    [notifications, categoryFilter]
  );

  const isItemUnread = (item: NotificationItem) => {
    if (allMarkedRead) return false;
    if (localReadIds[item.id]) return false;
    return item.unread;
  };

  const handleMarkAllRead = async () => {
    setAllMarkedRead(true);
    try {
      await fetch('/api/v1/notifications', { method: 'PATCH' });
      await onUpdated();
    } catch {
      // keep optimistic UI state in demo workspace
    }
  };

  const handleOpenDetails = async (item: NotificationItem) => {
    setSelectedId(item.id);
    if (isItemUnread(item)) {
      setLocalReadIds((prev) => ({ ...prev, [item.id]: true }));
      try {
        await fetch('/api/v1/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: item.id }),
        });
        await onUpdated();
      } catch {
        // ignore optimistic update failure
      }
    }
  };

  if (selectedNotification) {
    const catKey: NotificationCategory = selectedNotification.category ?? 'announcements';
    return (
      <div className="flex flex-col gap-6 max-w-4xl">
        <div className="flex items-center gap-3 border-b border-brand-border/70 pb-4">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            aria-label={copy.detail.backAria}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackIcon className="h-4 w-4" />
          </button>
          <h2 className="text-xl font-bold text-brand-text">{copy.detail.title}</h2>
        </div>

        <article className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-brand-border pb-3">
            <span className="rounded-full bg-brand-soft-light px-3 py-0.5 text-xs font-semibold text-brand-on-lime">
              {copy.categories[catKey]}
            </span>
            <span className="text-xs text-brand-text-muted tabular-nums">
              {isRtl
                ? selectedNotification.dateFa ?? selectedNotification.timeFa
                : selectedNotification.dateEn ?? selectedNotification.timeEn}
            </span>
          </div>

          <h3 className="flex flex-wrap items-center gap-2 text-lg font-bold text-brand-text">
            <span>{isRtl ? selectedNotification.titleFa : selectedNotification.titleEn}</span>
            {selectedNotification.relatedTxRef && (
              <span className="font-mono text-sm text-brand-lime" dir="ltr">
                ({selectedNotification.relatedTxRef})
              </span>
            )}
          </h3>

          <p className="text-sm leading-7 text-brand-text-muted">
            {isRtl ? selectedNotification.descFa : selectedNotification.descEn}
          </p>

          <div className="flex flex-wrap items-center gap-3 border-t border-brand-border pt-4">
            <Button
              type="button"
              variant="lime"
              onClick={() => onViewTransaction(selectedNotification.relatedTxRef)}
            >
              {copy.detail.viewRelatedTxBtn}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setSelectedId(null)}>
              {copy.detail.backToNotificationsBtn}
            </Button>
          </div>
        </article>
      </div>
    );
  }

  const categoryTabs: readonly { id: NotificationFilterCategory; label: string }[] = [
    { id: 'all', label: copy.categories.all },
    { id: 'financial', label: copy.categories.financial },
    { id: 'security', label: copy.categories.security },
    { id: 'trades', label: copy.categories.trades },
    { id: 'bots_pools', label: copy.categories.bots_pools },
    { id: 'announcements', label: copy.categories.announcements },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
          <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode('list')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              previewMode === 'list'
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {copy.stateList}
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('empty')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              previewMode === 'empty'
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {copy.stateEmpty}
          </button>
          <button
            type="button"
            onClick={() => setPreviewMode('loading')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              previewMode === 'loading'
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {copy.stateLoading}
          </button>
          <Button type="button" variant="lime" size="sm" onClick={() => void handleMarkAllRead()}>
            {copy.markAllReadBtn}
          </Button>
        </div>
      </div>

      {/* Category Chips */}
      <section className="flex flex-wrap items-center gap-2">
        {categoryTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setPreviewMode('list');
              setCategoryFilter(tab.id);
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              categoryFilter === tab.id && previewMode === 'list'
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                : 'bg-brand-surface border border-brand-border text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </section>

      {/* Content States */}
      {previewMode === 'loading' ? (
        <section
          aria-busy="true"
          className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6"
        >
          <div className="h-14 rounded-lg bg-brand-elevated animate-pulse" />
          <div className="h-14 rounded-lg bg-brand-elevated animate-pulse" />
          <div className="h-14 rounded-lg bg-brand-elevated animate-pulse" />
        </section>
      ) : previewMode === 'empty' || filtered.length === 0 ? (
        <section className="flex flex-col items-center gap-2.5 rounded-2xl border border-brand-border bg-brand-surface p-10 text-center">
          <BellOff className="h-8 w-8 text-brand-text-muted" />
          <h3 className="text-base font-bold text-brand-text">{copy.emptyTitle}</h3>
          <p className="text-xs text-brand-text-muted max-w-md">{copy.emptyDesc}</p>
        </section>
      ) : (
        <section className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-brand-surface shadow-sm">
          {filtered.map((item) => {
            const unread = isItemUnread(item);
            const Icon = getCategoryIcon(item.category);
            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-start justify-between gap-4 p-5 transition-colors ${
                  unread ? 'bg-brand-bg/90' : 'bg-brand-surface'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      unread
                        ? 'bg-brand-soft-light text-brand-on-lime'
                        : 'bg-brand-elevated text-brand-text'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex items-center gap-2">
                      {unread && (
                        <span
                          className="h-2 w-2 shrink-0 rounded-full bg-brand-lime"
                          aria-label={copy.unreadAria}
                        />
                      )}
                      <h3 className="text-sm font-bold text-brand-text">
                        {isRtl ? item.titleFa : item.titleEn}
                      </h3>
                    </div>
                    <p className="text-xs leading-6 text-brand-text-muted">
                      {isRtl ? item.descFa : item.descEn}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-brand-text-muted tabular-nums">
                      <span>{isRtl ? item.dateFa ?? item.timeFa : item.dateEn ?? item.timeEn}</span>
                      {item.relatedTxRef && (
                        <span className="inline-flex items-center gap-1 font-mono text-brand-lime" dir="ltr">
                          <Info className="h-3 w-3" />
                          {item.relatedTxRef}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  variant={unread ? 'outline' : 'secondary'}
                  size="sm"
                  onClick={() => void handleOpenDetails(item)}
                >
                  {unread ? copy.viewBtn : copy.detailsBtn}
                </Button>
              </div>
            );
          })}
        </section>
      )}

      {/* Mobile Support, Help & Referral Cross-Hub (code_3fa1c97c) */}
      {onNavigateTab && (
        <div className="flex flex-col gap-4 md:hidden">
          <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4">
            <h3 className="text-sm font-bold text-brand-text">
              {dict.dashboard.mobileHub.supportAndHelp}
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="lime"
                size="sm"
                onClick={() => onNavigateTab('tickets')}
              >
                {dict.dashboard.navItems.tickets}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => onNavigateTab('help')}
              >
                {dict.dashboard.navItems.help}
              </Button>
            </div>
          </section>

          <section className="flex flex-col gap-2.5 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-surface to-brand-bg p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-brand-text">
                {dict.dashboard.referralCenter.title}
              </h3>
              <button
                type="button"
                onClick={() => onNavigateTab('referral')}
                className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
              >
                {dict.dashboard.referralCenter.historyBtn}
              </button>
            </div>
            <p className="text-xs text-brand-text-muted">
              {dict.dashboard.referralCenter.subtitle}
            </p>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-elevated px-3 py-2">
              <span className="font-mono text-xs font-bold text-brand-text" dir="ltr">
                {referralCode || 'DEMO-REF-8492'}
              </span>
              <Button
                type="button"
                variant="lime"
                size="sm"
                onClick={() => {
                  void navigator.clipboard?.writeText(referralCode || 'DEMO-REF-8492');
                  setCopiedMobileRef(true);
                  setTimeout(() => setCopiedMobileRef(false), 1800);
                }}
              >
                {copiedMobileRef ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>
                  {copiedMobileRef
                    ? dict.dashboard.account.copied
                    : dict.dashboard.referralCenter.copyCodeBtn}
                </span>
              </Button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
