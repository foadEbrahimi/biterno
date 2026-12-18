'use client';

import React, { useState } from 'react';
import {
  ArrowDownToLine,
  ArrowLeftRight,
  ArrowUpFromLine,
  Bot,
  Layers,
  Zap,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import { ASSET_PRECISION, formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type { Currency, Locale, Transaction, Wallet } from '@/types/domain';
import type { DashboardTab } from './types';

interface DashboardOverviewProps {
  locale: Locale;
  dict: Dictionary;
  wallet: Wallet;
  transactions: readonly Transaction[];
  markets: readonly Currency[];
  onNavigateTab: (tab: DashboardTab) => void;
  onOpenQuickActions: () => void;
}

const CHART_PATHS: Record<'1D' | '1W' | '1M' | '3M' | '1Y', { path: string; area: string }> = {
  '1D': {
    path: 'M 20 170 C 120 165, 220 140, 320 132 C 420 124, 540 82, 700 44',
    area: 'M 20 170 C 120 165, 220 140, 320 132 C 420 124, 540 82, 700 44 L 700 220 L 20 220 Z',
  },
  '1W': {
    path: 'M 20 185 C 140 160, 260 150, 360 118 C 480 96, 580 76, 700 54',
    area: 'M 20 185 C 140 160, 260 150, 360 118 C 480 96, 580 76, 700 54 L 700 220 L 20 220 Z',
  },
  '1M': {
    path: 'M 20 198 C 160 182, 280 140, 400 128 C 520 116, 610 68, 700 38',
    area: 'M 20 198 C 160 182, 280 140, 400 128 C 520 116, 610 68, 700 38 L 700 220 L 20 220 Z',
  },
  '3M': {
    path: 'M 20 190 C 160 195, 280 165, 410 112 C 530 74, 620 62, 700 40',
    area: 'M 20 190 C 160 195, 280 165, 410 112 C 530 74, 620 62, 700 40 L 700 220 L 20 220 Z',
  },
  '1Y': {
    path: 'M 20 206 C 170 184, 310 152, 440 114 C 560 80, 640 52, 700 28',
    area: 'M 20 206 C 170 184, 310 152, 440 114 C 560 80, 640 52, 700 28 L 700 220 L 20 220 Z',
  },
};

export function DashboardOverview({
  locale,
  dict,
  wallet,
  transactions,
  markets,
  onNavigateTab,
  onOpenQuickActions,
}: DashboardOverviewProps) {
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1M');

  const tfOptions: readonly TabOption<'1D' | '1W' | '1M' | '3M' | '1Y'>[] = [
    { id: '1D', label: dict.dashboard.overview.timeframes['1D'] },
    { id: '1W', label: dict.dashboard.overview.timeframes['1W'] },
    { id: '1M', label: dict.dashboard.overview.timeframes['1M'] },
    { id: '3M', label: dict.dashboard.overview.timeframes['3M'] },
    { id: '1Y', label: dict.dashboard.overview.timeframes['1Y'] },
  ];

  const chart = CHART_PATHS[timeframe];

  return (
    <div className="flex flex-col gap-6">
      {/* Total Asset Hero Card */}
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-surface to-brand-bg p-6 lg:grid-cols-12 shadow-lg">
        <div className="flex flex-col justify-between gap-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-brand-text-muted">
                {dict.dashboard.overview.totalAssetLabel}
              </span>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="font-mono text-3xl font-extrabold text-brand-text tabular-nums sm:text-4xl" dir="ltr">
                  {formatDecimalDisplay(wallet.totalValueToman, 0)}
                </span>
                <span className="text-sm font-medium text-brand-text-muted">
                  {dict.exchange.aside.tomanUnit}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs text-brand-text-muted">
                <span>
                  {dict.dashboard.overview.usdtApprox}{' '}
                  <strong className="font-mono text-brand-text tabular-nums" dir="ltr">
                    {formatDecimalDisplay(wallet.totalUsdtEquivalent, 2)} USDT
                  </strong>
                </span>
                <Badge variant="positive">
                  <span className="font-mono tabular-nums" dir="ltr">
                    {wallet.change24hPct}%
                  </span>
                </Badge>
              </div>
            </div>

            <Button variant="lime" size="sm" onClick={onOpenQuickActions}>
              <Zap className="h-3.5 w-3.5" />
              <span>{dict.dashboard.overview.quickActionsBtn}</span>
            </Button>
          </div>

          {/* Available vs Locked Breakdown Bar */}
          <div className="flex flex-col gap-2 rounded-xl border border-brand-border bg-brand-elevated/60 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-brand-text-muted">
                {dict.dashboard.overview.availableLabel}:{' '}
                <strong className="font-mono text-brand-lime tabular-nums" dir="ltr">
                  {formatDecimalDisplay(wallet.availableValueToman, 0)} ({wallet.availablePct}%)
                </strong>
              </span>
              <span className="text-brand-text-muted">
                {dict.dashboard.overview.lockedLabel}:{' '}
                <strong className="font-mono text-brand-warning tabular-nums" dir="ltr">
                  {formatDecimalDisplay(wallet.lockedValueToman, 0)} ({wallet.lockedPct}%)
                </strong>
              </span>
            </div>
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-brand-bg">
              <div
                className="h-full bg-brand-lime transition-all"
                style={{ width: `${wallet.availablePct}%` }}
              />
              <div
                className="h-full bg-brand-warning transition-all"
                style={{ width: `${wallet.lockedPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Quick Action Tiles */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:col-span-5 lg:grid-cols-2">
          <button
            type="button"
            onClick={() => onNavigateTab('quick-trade')}
            className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-brand-lime/40 bg-brand-elevated p-2.5 sm:p-4 text-center hover:border-brand-lime transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-brand-lime text-brand-on-lime">
              <ArrowLeftRight className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-brand-text">
              {dict.dashboard.navItems['quick-trade']}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('deposit')}
            className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-brand-border bg-brand-elevated p-2.5 sm:p-4 text-center hover:border-brand-lime transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-positive-surface text-brand-success">
              <ArrowDownToLine className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-brand-text">
              {dict.dashboard.navItems.deposit}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('withdraw')}
            className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-brand-border bg-brand-elevated p-2.5 sm:p-4 text-center hover:border-brand-lime transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-warning-surface text-brand-warning">
              <ArrowUpFromLine className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-brand-text">
              {dict.dashboard.navItems.withdraw}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('bots')}
            className="flex flex-col items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-brand-border bg-brand-elevated p-2.5 sm:p-4 text-center hover:border-brand-lime transition-colors cursor-pointer"
          >
            <span className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-lg bg-brand-bg text-brand-lime">
              <Bot className="h-4 w-4 sm:h-5 sm:w-5" />
            </span>
            <span className="text-[11px] sm:text-xs font-semibold text-brand-text">
              {dict.dashboard.mobileNav.botsAndPools}
            </span>
          </button>
        </div>
      </div>

      {/* Performance Chart + My Assets */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 md:col-span-1 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.dashboard.overview.chartTitle}
            </h2>
            <Tabs
              options={tfOptions}
              value={timeframe}
              onChange={setTimeframe}
              ariaLabel={dict.dashboard.overview.chartTitle}
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-brand-border bg-brand-bg p-3">
            <svg viewBox="0 0 720 230" className="h-52 w-full" aria-label="Portfolio Demo Chart">
              <defs>
                <linearGradient id="dashChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B8E45A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#B8E45A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="20" y1="60" x2="700" y2="60" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="20" y1="120" x2="700" y2="120" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="20" y1="180" x2="700" y2="180" stroke="#343D3E" strokeDasharray="4 4" />
              <path d={chart.area} fill="url(#dashChartGrad)" />
              <path d={chart.path} fill="none" stroke="#B8E45A" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 md:col-span-1 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.dashboard.overview.myAssetsTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('wallet')}
              className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
            >
              {dict.dashboard.overview.viewWallet}
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {wallet.balances.map((b) => (
              <div
                key={b.code}
                className="flex flex-col gap-2 rounded-xl border border-brand-border bg-brand-bg p-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${b.badgeClass}`}>
                      {b.code}
                    </span>
                    <span className="text-sm font-semibold text-brand-text">
                      {locale === 'fa' ? b.nameFa : b.nameEn}
                    </span>
                  </div>
                  <div className="text-end">
                    <div className="font-mono text-sm font-bold text-brand-text tabular-nums" dir="ltr">
                      {formatDecimalDisplay(b.available, ASSET_PRECISION[b.code])}
                    </div>
                    <div className="font-mono text-[11px] text-brand-text-muted tabular-nums">
                      {formatDecimalDisplay(b.valueToman, 0)} {dict.exchange.aside.tomanUnit}
                    </div>
                  </div>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-brand-elevated">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${b.sharePct}%`, backgroundColor: b.barColor }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions + Market Snapshot */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 md:col-span-1 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.dashboard.overview.recentTxTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('transactions')}
              className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
            >
              {dict.dashboard.overview.viewAllTx}
            </button>
          </div>
          <div className="flex flex-col divide-y divide-brand-border">
            {transactions.slice(0, 4).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <div className="text-sm font-medium text-brand-text">
                    {locale === 'fa' ? tx.titleFa : tx.titleEn}
                  </div>
                  <div className="font-mono text-xs text-brand-text-muted">
                    {locale === 'fa' ? tx.dateFa : tx.dateEn} • {tx.referenceCode}
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-mono text-sm font-semibold text-brand-text tabular-nums" dir="ltr">
                    {tx.amountDisplay}
                  </div>
                  <Badge
                    variant={
                      tx.status === 'success'
                        ? 'positive'
                        : tx.status === 'pending'
                          ? 'warning'
                          : 'negative'
                    }
                    className="mt-1"
                  >
                    {dict.dashboard.transactions.status[tx.status]}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 md:col-span-1 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.dashboard.overview.marketStripTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('markets')}
              className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
            >
              {dict.dashboard.overview.viewAllMarkets}
            </button>
          </div>
          <div className="flex flex-col divide-y divide-brand-border">
            {markets.slice(0, 4).map((m) => (
              <div key={m.code} className="flex items-center justify-between py-2.5">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-brand-elevated px-2 py-0.5 font-mono text-xs font-semibold text-brand-text">
                    {m.code}
                  </span>
                  <span className="text-sm text-brand-text">
                    {locale === 'fa' ? m.nameFa : m.nameEn}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-brand-text tabular-nums">
                    {formatDecimalDisplay(m.buyToman, 0)}
                  </span>
                  <Badge variant={m.change24h.startsWith('+') ? 'positive' : 'negative'}>
                    <span className="font-mono tabular-nums" dir="ltr">
                      {m.change24h}%
                    </span>
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Special Services Preview (Bots & Pools without speculative yields) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <Bot className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-brand-text">
                {dict.dashboard.overview.botsCardTitle}
              </h3>
              <p className="mt-1 text-xs leading-5 text-brand-text-muted">
                {dict.dashboard.overview.botsCardDesc}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigateTab('bots')}>
            {dict.dashboard.overview.configureBtn}
          </Button>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-elevated text-brand-lime">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-bold text-brand-text">
                {dict.dashboard.overview.poolsCardTitle}
              </h3>
              <p className="mt-1 text-xs leading-5 text-brand-text-muted">
                {dict.dashboard.overview.poolsCardDesc}
              </p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={() => onNavigateTab('pools')}>
            {dict.dashboard.overview.configureBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}
