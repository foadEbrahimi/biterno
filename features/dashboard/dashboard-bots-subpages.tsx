'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bot,
  CheckCircle2,
  Pause,
  Play,
  Plus,
  Search,
  Square,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { EmptyState } from '@/components/ui/state-views';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { calculateAllocationPreview } from '@/lib/finance/dashboard-metrics';
import { ASSET_PRECISION, formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type {
  ApiResponse,
  Balance,
  CurrencyCode,
  Locale,
  TradingBotConfig,
} from '@/types/domain';

function getBotDisplayName(bot: TradingBotConfig, locale: Locale): string {
  return locale === 'fa' ? bot.nameFa : bot.nameEn;
}

function getBotShortName(bot: TradingBotConfig, locale: Locale): string {
  return bot.shortLabel ?? getBotDisplayName(bot, locale);
}

function renderBotStatusBadge(
  status: TradingBotConfig['status'],
  t: Dictionary['dashboard']['botsDetailed']['myBots']
) {
  switch (status) {
    case 'scheduled_demo':
      return <Badge variant="positive">{t.statusActive}</Badge>;
    case 'paused':
      return <Badge variant="warning">{t.statusPaused}</Badge>;
    case 'pending':
      return <Badge variant="muted">{t.statusPending}</Badge>;
    case 'terminated':
    case 'draft':
    default:
      return <Badge variant="secondary">{t.statusTerminated}</Badge>;
  }
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 1. Bot Details Screen (matches step_694_media_8)                           */
/* ────────────────────────────────────────────────────────────────────────── */

export function BotDetailsView({
  locale,
  dict,
  bot,
  onBack,
  onStartSetup,
}: {
  locale: Locale;
  dict: Dictionary;
  bot: TradingBotConfig;
  onBack: () => void;
  onStartSetup: () => void;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.botsDetailed.details;
  const riskLevel = bot.riskLevel ?? 'medium';

  const riskBadge =
    riskLevel === 'low' ? (
      <Badge variant="positive">{copy.riskLow}</Badge>
    ) : riskLevel === 'high' ? (
      <Badge variant="negative">{copy.riskHigh}</Badge>
    ) : (
      <Badge variant="warning">{copy.riskMedium}</Badge>
    );

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.backAria}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-brand-text truncate">{copy.title}</h2>
            <p className="mt-0.5 text-xs text-brand-text-muted truncate">
              {getBotDisplayName(bot, locale)} — {copy.configurableBadge}
            </p>
          </div>
        </div>

        <Button type="button" variant="lime" size="md" onClick={onStartSetup}>
          <span>{copy.launchCta}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-brand-text">{copy.howItWorksTitle}</h3>
              <Badge variant="secondary">{copy.configurableBadge}</Badge>
            </div>
            <p className="text-sm leading-6 text-brand-text-muted">{copy.howItWorksDesc}</p>

            <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-brand-text">{copy.simChartTitle}</span>
                <span className="text-[11px] text-brand-text-muted">{copy.simChartNote}</span>
              </div>
              <svg viewBox="0 0 600 160" className="h-40 w-full" aria-label={copy.simChartTitle}>
                <line x1="0" y1="40" x2="600" y2="40" stroke="#343D3E" strokeDasharray="4 4" />
                <line x1="0" y1="80" x2="600" y2="80" stroke="#343D3E" strokeDasharray="4 4" />
                <line x1="0" y1="120" x2="600" y2="120" stroke="#343D3E" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#B8E45A"
                  strokeWidth="2.5"
                  points="10,125 95,112 180,118 265,92 350,98 435,70 520,76 590,54"
                />
              </svg>
            </div>
          </section>

          <section className="flex items-start gap-3 rounded-2xl border border-brand-warning/30 bg-warning-surface p-5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-brand-warning" />
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-bold text-brand-warning">{copy.riskTitle}</h3>
              <p className="text-xs leading-5 text-brand-warning/90">{copy.riskDesc}</p>
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-4">
          <h3 className="text-base font-semibold text-brand-text">{copy.specsTitle}</h3>
          <div className="flex flex-col divide-y divide-brand-border text-xs">
            <div className="flex items-center justify-between gap-2 py-3">
              <span className="text-brand-text-muted">{copy.strategyCategoryLabel}</span>
              <span className="font-semibold text-brand-text">{copy.strategyCategoryValue}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-3">
              <span className="text-brand-text-muted">{copy.supportedAssetLabel}</span>
              <span className="font-semibold text-brand-text">
                {bot.assetCode ? `${bot.assetCode} (${copy.configurableBadge})` : copy.supportedAssetValue}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-3">
              <span className="text-brand-text-muted">{copy.minCapitalLabel}</span>
              <span className="font-semibold text-brand-text">{copy.configurableBadge}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-3">
              <span className="text-brand-text-muted">{copy.riskLevelLabel}</span>
              {riskBadge}
            </div>
            <div className="flex items-center justify-between gap-2 py-3">
              <span className="text-brand-text-muted">{copy.operationalCondLabel}</span>
              <span className="font-semibold text-brand-text">{copy.operationalCondValue}</span>
            </div>
          </div>
          <Button type="button" variant="lime" size="lg" className="w-full" onClick={onStartSetup}>
            {copy.startSetupCta}
          </Button>
        </aside>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 2. Bot Setup Screen (matches step_694_media_9)                             */
/* ────────────────────────────────────────────────────────────────────────── */

type PreviewAlertState = 'default' | 'insufficient' | 'failed';

export function BotSetupView({
  locale,
  dict,
  bots,
  balances,
  initialBotId,
  onBack,
  onCancel,
  onViewMyBots,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  bots: readonly TradingBotConfig[];
  balances: readonly Balance[];
  initialBotId?: string;
  onBack: () => void;
  onCancel: () => void;
  onViewMyBots: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.botsDetailed.setup;

  const fallbackBalances = useMemo<readonly Balance[]>(() => {
    if (balances.length > 0) return balances;
    return [
      {
        code: 'USDT',
        nameFa: 'تتر',
        nameEn: 'Tether USD',
        available: '620.00',
        locked: '0',
        total: '620.00',
        valueToman: '0',
        sharePct: '100',
        precision: 2,
        barColor: '#35B879',
        badgeClass: '',
        isDemo: true,
      },
      {
        code: 'IRR',
        nameFa: 'تومان ایران',
        nameEn: 'Iranian Toman',
        available: '48500000',
        locked: '0',
        total: '48500000',
        valueToman: '48500000',
        sharePct: '0',
        precision: 0,
        barColor: '#B8E45A',
        badgeClass: '',
        isDemo: true,
      },
    ];
  }, [balances]);

  const [previewState, setPreviewState] = useState<PreviewAlertState>('default');
  const [selectedBotId, setSelectedBotId] = useState<string>(
    initialBotId ?? bots[0]?.id ?? 'bot-1'
  );
  const [assetCode, setAssetCode] = useState<CurrencyCode>(fallbackBalances[1]?.code ?? 'USDT');
  const [allocatedAmount, setAllocatedAmount] = useState<string>('200.00');
  const [botMode, setBotMode] = useState<'conservative' | 'balanced'>('conservative');
  const [ackChecked, setAckChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successDone, setSuccessDone] = useState(false);

  const selectedBot = bots.find((b) => b.id === selectedBotId) ?? bots[0];
  const activeBalance =
    fallbackBalances.find((b) => b.code === assetCode) ?? fallbackBalances[0];
  const precision = ASSET_PRECISION[activeBalance.code] ?? 2;

  const previewMath = calculateAllocationPreview(
    activeBalance.available,
    allocatedAmount,
    precision
  );

  const handleStateToggle = (next: PreviewAlertState) => {
    setPreviewState(next);
    setSuccessDone(false);
    if (next === 'insufficient') setErrorMsg(copy.errInsufficient);
    else if (next === 'failed') setErrorMsg(copy.errFailed);
    else setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessDone(false);

    if (previewState === 'insufficient') {
      setErrorMsg(copy.errInsufficient);
      return;
    }
    if (previewState === 'failed') {
      setErrorMsg(copy.errFailed);
      return;
    }
    if (!previewMath.isValidPositive) {
      setErrorMsg(copy.errInvalidAmount);
      return;
    }
    if (!previewMath.hasSufficientBalance) {
      setErrorMsg(copy.errInsufficient);
      return;
    }
    if (!ackChecked) {
      setErrorMsg(copy.errAckRequired);
      return;
    }

    setErrorMsg(null);
    setSubmitting(true);
    try {
      const botLabel = selectedBot
        ? getBotShortName(selectedBot, locale)
        : 'Alpha Demo';
      const res = await fetch('/api/v1/bots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${botLabel} (${activeBalance.code})`,
          pair: selectedBot?.pair ?? `${activeBalance.code} → USDT`,
          schedule: selectedBot?.schedule ?? 'weekly',
          amountPerCycle: allocatedAmount.trim(),
          assetCode: activeBalance.code,
          mode: botMode,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ bot: TradingBotConfig }>;
      if (!res.ok || !json.success) {
        if (!json.success && json.error.code === 'INSUFFICIENT_BALANCE') {
          setErrorMsg(copy.errInsufficient);
        } else {
          setErrorMsg(copy.errFailed);
        }
        return;
      }
      await onUpdated();
      setSuccessDone(true);
    } catch {
      setErrorMsg(copy.errFailed);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.backAria}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-brand-text truncate">{copy.title}</h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
          </div>
        </div>

        {/* 3 Preview State Toggles matching Stitch */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['default', 'insufficient', 'failed'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => handleStateToggle(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                previewState === st
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                  : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {st === 'default'
                ? copy.stateDefault
                : st === 'insufficient'
                  ? copy.stateInsufficient
                  : copy.stateFailed}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-8"
        >
          {errorMsg && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-brand-danger/40 bg-negative-surface p-3.5 text-xs text-brand-danger"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successDone && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-success/40 bg-positive-surface p-3.5 text-xs text-brand-success"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{copy.successBanner}</span>
              </div>
              <Button type="button" variant="lime" size="sm" onClick={onViewMyBots}>
                {copy.viewMyBotsBtn}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="bot-setup-select" className="text-xs font-semibold text-brand-text">
                {copy.step1Label}
              </label>
              <Select
                id="bot-setup-select"
                value={selectedBotId}
                onChange={(e) => setSelectedBotId(e.target.value)}
              >
                {bots.map((b) => (
                  <option key={b.id} value={b.id}>
                    {getBotDisplayName(b, locale)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="bot-asset-select" className="text-xs font-semibold text-brand-text">
                {copy.step2Label}
              </label>
              <Select
                id="bot-asset-select"
                value={activeBalance.code}
                onChange={(e) => {
                  setAssetCode(e.target.value as CurrencyCode);
                  setErrorMsg(null);
                  setPreviewState('default');
                }}
              >
                {fallbackBalances.map((b) => (
                  <option key={b.code} value={b.code}>
                    {b.code} ({formatDecimalDisplay(b.available, ASSET_PRECISION[b.code])})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="bot-alloc-input" className="text-xs font-semibold text-brand-text">
                {copy.step3Label}
              </label>
              <span className="text-xs text-brand-text-muted">
                {copy.availableBalancePrefix}{' '}
                <span className="font-mono tabular-nums text-brand-text" dir="ltr">
                  {previewMath.formattedAvailable} {activeBalance.code}
                </span>{' '}
                {copy.demoTag}
              </span>
            </div>
            <Input
              id="bot-alloc-input"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={allocatedAmount}
              onChange={(e) => {
                setAllocatedAmount(e.target.value);
                if (previewState !== 'default') setPreviewState('default');
                setErrorMsg(null);
              }}
              className="font-mono tabular-nums"
            />
            <span className="text-[11px] text-brand-text-muted">{copy.minMaxHint}</span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="bot-mode-select" className="text-xs font-semibold text-brand-text">
              {copy.step4Label}
            </label>
            <Select
              id="bot-mode-select"
              value={botMode}
              onChange={(e) => setBotMode(e.target.value as 'conservative' | 'balanced')}
            >
              <option value="conservative">{copy.modeConservative}</option>
              <option value="balanced">{copy.modeBalanced}</option>
            </Select>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-brand-border bg-brand-bg p-3.5 text-xs text-brand-text">
            <input
              type="checkbox"
              checked={ackChecked}
              onChange={(e) => setAckChecked(e.target.checked)}
              className="mt-0.5 rounded border-brand-border bg-brand-surface text-brand-lime focus:ring-brand-lime"
            />
            <span>{copy.ackLabel}</span>
          </label>

          <div className="flex items-center justify-end gap-3 border-t border-brand-border pt-4">
            <Button type="button" variant="secondary" onClick={onCancel}>
              {copy.cancelBtn}
            </Button>
            <Button type="submit" variant="lime" disabled={submitting}>
              {submitting ? '...' : copy.confirmBtn}
            </Button>
          </div>
        </form>

        <aside className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-4">
          <h3 className="text-base font-semibold text-brand-text">{copy.summaryTitle}</h3>
          <div className="flex flex-col divide-y divide-brand-border text-xs">
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-brand-text-muted">{copy.selectedBotLabel}</span>
              <span className="font-semibold text-brand-text truncate max-w-[160px]">
                {selectedBot ? getBotShortName(selectedBot, locale) : 'Alpha Demo'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-brand-text-muted">{copy.allocatedLabel}</span>
              <span className="inline-flex items-center gap-1 font-semibold text-brand-text">
                <span className="font-mono tabular-nums" dir="ltr">
                  {previewMath.formattedRequested} {activeBalance.code}
                </span>
                <span>{copy.demoTag}</span>
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-brand-text-muted">{copy.feeLabel}</span>
              <span className="font-semibold text-brand-text">{copy.configurableValue}</span>
            </div>
            <div className="flex items-center justify-between gap-2 py-2.5">
              <span className="text-brand-text-muted">{copy.remainingLabel}</span>
              <span
                className={`font-mono font-bold tabular-nums ${
                  previewMath.hasSufficientBalance || !previewMath.isValidPositive
                    ? 'text-brand-lime'
                    : 'text-brand-danger'
                }`}
                dir="ltr"
              >
                {previewMath.formattedRemaining} {activeBalance.code}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 3. My Bots Screen (matches step_694_media_6)                               */
/* ────────────────────────────────────────────────────────────────────────── */

type MyBotsFilter = 'all' | 'active' | 'paused' | 'pending' | 'terminated';

export function MyBotsView({
  locale,
  dict,
  bots,
  onLaunchNew,
  onSelectBotPerformance,
}: {
  locale: Locale;
  dict: Dictionary;
  bots: readonly TradingBotConfig[];
  onLaunchNew: () => void;
  onSelectBotPerformance: (bot: TradingBotConfig) => void;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.botsDetailed.myBots;

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<MyBotsFilter>('all');

  const filtered = bots.filter((b) => {
    if (statusFilter === 'active' && b.status !== 'scheduled_demo') return false;
    if (statusFilter === 'paused' && b.status !== 'paused') return false;
    if (statusFilter === 'pending' && b.status !== 'pending') return false;
    if (
      statusFilter === 'terminated' &&
      b.status !== 'terminated' &&
      b.status !== 'draft'
    ) {
      return false;
    }

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const hay = `${b.nameFa} ${b.nameEn} ${b.shortLabel ?? ''} ${b.pair}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filterChips: readonly { id: MyBotsFilter; label: string }[] = [
    { id: 'all', label: copy.filterAll },
    { id: 'active', label: copy.filterActive },
    { id: 'paused', label: copy.filterPaused },
    { id: 'pending', label: copy.filterPending },
    { id: 'terminated', label: copy.filterTerminated },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
          <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
        </div>

        <Button type="button" variant="lime" size="sm" onClick={onLaunchNew}>
          <Plus className="h-4 w-4" />
          <span>{copy.launchNewBtn}</span>
        </Button>
      </div>

      {/* Search + Status Filters */}
      <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1 min-w-0">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
              isRtl ? 'right-3' : 'left-3'
            }`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchPlaceholder}
            className={`h-10 w-full rounded-lg border border-brand-border bg-brand-bg py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
              isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {filterChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setStatusFilter(chip.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                statusFilter === chip.id
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                  : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          actionLabel={copy.filterAll}
          onAction={() => {
            setStatusFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>{copy.colBotName}</TableHead>
                <TableHead>{copy.colStatus}</TableHead>
                <TableHead>{copy.colAllocated}</TableHead>
                <TableHead>{copy.colStartDate}</TableHead>
                <TableHead>{copy.colEstValue}</TableHead>
                <TableHead>{copy.colDemoIndex}</TableHead>
                <TableHead>{copy.colActions}</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {filtered.map((bot) => {
                const idx = bot.demoIndexPct ?? '0.00%';
                const isNeg = idx.startsWith('-');
                const isPos = idx.startsWith('+');
                const unit = bot.assetCode ?? 'USDT';
                return (
                  <TableRow key={bot.id}>
                    <TableCell className="font-semibold text-brand-text">
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 shrink-0 text-brand-lime" />
                        <span>{getBotShortName(bot, locale)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{renderBotStatusBadge(bot.status, copy)}</TableCell>
                    <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                      {bot.allocatedCapital ?? bot.amountPerCycle} {unit}
                    </TableCell>
                    <TableCell className="text-xs text-brand-text-muted tabular-nums">
                      {isRtl ? bot.startDateFa ?? '۱۴۰۵/۰۹/۲۶' : bot.startDateEn ?? '2026-12-17'}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                      {bot.estimatedValue ?? bot.amountPerCycle} {unit}
                    </TableCell>
                    <TableCell
                      className={`font-mono text-xs font-semibold tabular-nums ${
                        isPos
                          ? 'text-brand-lime'
                          : isNeg
                            ? 'text-brand-danger'
                            : 'text-brand-text-muted'
                      }`}
                      dir="ltr"
                    >
                      {idx}
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onSelectBotPerformance(bot)}
                        className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                      >
                        {copy.detailsPerformanceBtn}
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 4. Bot Performance Screen (matches step_694_media_7)                       */
/* ────────────────────────────────────────────────────────────────────────── */

export function BotPerformanceView({
  locale,
  dict,
  bot,
  onBack,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  bot: TradingBotConfig;
  onBack: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.botsDetailed.performance;
  const myCopy = dict.dashboard.botsDetailed.myBots;

  const [range, setRange] = useState<'7d' | '30d' | 'all'>('7d');
  const [confirmAction, setConfirmAction] = useState<
    'pause' | 'resume' | 'terminate' | null
  >(null);
  const [updating, setUpdating] = useState(false);

  const unit = bot.assetCode ?? 'USDT';
  const allocated = bot.allocatedCapital ?? bot.amountPerCycle;
  const estVal = bot.estimatedValue ?? allocated;
  const realized = bot.realizedResult ?? '0.00';
  const unrealized = bot.unrealizedResult ?? '0.00';

  const chartPoints =
    range === '7d'
      ? '10,140 100,130 190,118 280,124 370,96 460,82 590,62'
      : range === '30d'
        ? '10,152 100,138 190,144 280,108 370,112 460,88 590,54'
        : '10,160 100,146 190,132 280,120 370,104 460,78 590,48';

  const handleConfirmStatus = async () => {
    if (!confirmAction) return;
    setUpdating(true);
    try {
      await fetch('/api/v1/bots', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bot.id, action: confirmAction }),
      });
      await onUpdated();
      setConfirmAction(null);
    } finally {
      setUpdating(false);
    }
  };

  const events = bot.executionHistory ?? [
    {
      id: 'default-ev',
      timeFa: '۱۴۰۵/۰۹/۲۶ — ۱۲:۱۰',
      timeEn: '2026-12-17 12:10',
      eventFa: 'به‌روزرسانی وضعیت نمایشی',
      eventEn: 'Demo State Evaluation',
      amount: `${estVal} ${unit}`,
      status: 'recorded' as const,
    },
  ];

  const confirmTitle =
    confirmAction === 'pause'
      ? copy.confirmPauseTitle
      : confirmAction === 'resume'
        ? copy.confirmResumeTitle
        : copy.confirmTerminateTitle;

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            aria-label={copy.backAria}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-brand-text truncate">
              {copy.titlePrefix} — {getBotShortName(bot, locale)}
            </h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {bot.status !== 'terminated' && (
            <>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="border border-brand-warning/40 bg-warning-surface text-brand-warning hover:bg-warning-surface/80"
                disabled={bot.status === 'paused'}
                onClick={() => setConfirmAction('pause')}
              >
                <Pause className="h-3.5 w-3.5" />
                <span>{copy.pauseAction}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={bot.status === 'scheduled_demo'}
                onClick={() => setConfirmAction('resume')}
              >
                <Play className="h-3.5 w-3.5" />
                <span>{copy.resumeAction}</span>
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="border border-brand-danger/40 bg-negative-surface text-brand-danger hover:bg-negative-surface/80"
                onClick={() => setConfirmAction('terminate')}
              >
                <Square className="h-3.5 w-3.5" />
                <span>{copy.terminateAction}</span>
              </Button>
            </>
          )}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiAllocated}</span>
          <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
            {allocated} {unit}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiEstValue}</span>
          <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
            {estVal} {unit}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiRealized}</span>
          <span className="font-mono text-xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {realized}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiUnrealized}</span>
          <span
            className={`font-mono text-xl font-bold tabular-nums ${
              unrealized.startsWith('-') ? 'text-brand-danger' : 'text-brand-lime'
            }`}
            dir="ltr"
          >
            {unrealized}
          </span>
        </div>
      </section>

      {/* Chart + Config Summary */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-brand-text">{copy.chartTitle}</h3>
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: '7d', label: copy.range7D },
                  { id: '30d', label: copy.range30D },
                  { id: 'all', label: copy.rangeAll },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRange(opt.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    range === opt.id
                      ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                      : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <svg viewBox="0 0 600 180" className="h-44 w-full" aria-label={copy.chartTitle}>
            <line x1="0" y1="45" x2="600" y2="45" stroke="#343D3E" strokeDasharray="4 4" />
            <line x1="0" y1="90" x2="600" y2="90" stroke="#343D3E" strokeDasharray="4 4" />
            <line x1="0" y1="135" x2="600" y2="135" stroke="#343D3E" strokeDasharray="4 4" />
            <polyline fill="none" stroke="#B8E45A" strokeWidth="2.5" points={chartPoints} />
          </svg>
        </div>

        <aside className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-4">
          <h3 className="text-base font-semibold text-brand-text">{copy.configSummaryTitle}</h3>
          <div className="flex flex-col divide-y divide-brand-border text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.currentStatusLabel}</span>
              {renderBotStatusBadge(bot.status, myCopy)}
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.configModeLabel}</span>
              <span className="font-semibold text-brand-text">
                {bot.mode === 'conservative'
                  ? copy.modeConservativeText
                  : copy.modeBalancedText}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.startDateLabel}</span>
              <span className="text-brand-text tabular-nums">
                {isRtl ? bot.startDateFa ?? '۱۴۰۵/۰۹/۱۲' : bot.startDateEn ?? '2026-12-03'}
              </span>
            </div>
          </div>
        </aside>
      </section>

      {/* Execution History Placeholder */}
      <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-base font-semibold text-brand-text">{copy.historyTitle}</h3>
        <Table>
          <TableHeader>
            <tr>
              <TableHead>{copy.colTime}</TableHead>
              <TableHead>{copy.colEvent}</TableHead>
              <TableHead>{copy.colAmount}</TableHead>
              <TableHead>{copy.colStatus}</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {events.map((ev) => (
              <TableRow key={ev.id}>
                <TableCell className="text-xs text-brand-text-muted tabular-nums">
                  {isRtl ? ev.timeFa : ev.timeEn}
                </TableCell>
                <TableCell className="text-xs font-medium text-brand-text">
                  {isRtl ? ev.eventFa : ev.eventEn}
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                  {ev.amount}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      ev.status === 'recorded'
                        ? 'positive'
                        : ev.status === 'pending'
                          ? 'warning'
                          : 'secondary'
                    }
                  >
                    {ev.status === 'recorded'
                      ? copy.statusRecorded
                      : ev.status === 'pending'
                        ? copy.statusPending
                        : copy.statusPaused}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <Modal
        open={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={confirmTitle}
      >
        <div className="flex flex-col gap-4 text-xs">
          <p className="text-brand-text-muted">{copy.confirmBody}</p>
          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConfirmAction(null)}
            >
              {copy.cancelBtn}
            </Button>
            <Button
              type="button"
              variant="lime"
              size="sm"
              disabled={updating}
              onClick={() => void handleConfirmStatus()}
            >
              {updating ? '...' : copy.confirmBtn}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
