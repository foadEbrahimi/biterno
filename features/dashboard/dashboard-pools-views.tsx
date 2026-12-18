'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  Plus,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { DemoNoticeBanner, EmptyState } from '@/components/ui/state-views';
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
  ParticipationPoolConfig,
  UserPoolParticipation,
} from '@/types/domain';

type PoolSubView = 'overview' | 'details' | 'participation' | 'my-pools' | 'performance';
type PoolCapacityFilter = 'all' | 'available' | 'full';
type PoolPreviewState = 'default' | 'insufficient' | 'failed';

function getPoolTitle(pool: ParticipationPoolConfig, locale: Locale): string {
  return locale === 'fa' ? pool.titleFa : pool.titleEn;
}

function getPoolShortTitle(pool: ParticipationPoolConfig, locale: Locale): string {
  if (locale === 'fa') return pool.shortTitleFa ?? pool.titleFa;
  return pool.shortTitleEn ?? pool.titleEn;
}

export function DashboardPoolsModule({
  locale,
  dict,
  pools,
  participations = [],
  balances = [],
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  pools: readonly ParticipationPoolConfig[];
  participations?: readonly UserPoolParticipation[];
  balances?: readonly Balance[];
  onUpdated: () => Promise<void>;
}) {
  const [subView, setSubView] = useState<PoolSubView>('overview');
  const [selectedPoolId, setSelectedPoolId] = useState<string>(pools[0]?.id ?? 'pool-usdt');
  const [selectedParticipationId, setSelectedParticipationId] = useState<string>(
    participations[0]?.id ?? 'part-1'
  );

  const selectedPool = pools.find((p) => p.id === selectedPoolId) ?? pools[0];
  const selectedParticipation =
    participations.find((p) => p.id === selectedParticipationId) ?? participations[0];

  if (subView === 'details' && selectedPool) {
    return (
      <PoolDetailsView
        locale={locale}
        dict={dict}
        pool={selectedPool}
        onBack={() => setSubView('overview')}
        onStartParticipation={() => setSubView('participation')}
      />
    );
  }

  if (subView === 'participation') {
    return (
      <PoolParticipationView
        locale={locale}
        dict={dict}
        pools={pools}
        balances={balances}
        initialPoolId={selectedPool?.id}
        onBack={() => setSubView('details')}
        onCancel={() => setSubView('overview')}
        onViewMyPools={() => setSubView('my-pools')}
        onUpdated={onUpdated}
      />
    );
  }

  if (subView === 'my-pools') {
    return (
      <MyPoolsView
        locale={locale}
        dict={dict}
        participations={participations}
        onBackOverview={() => setSubView('overview')}
        onNewParticipation={() => setSubView('participation')}
        onOpenPerformance={(part) => {
          setSelectedParticipationId(part.id);
          setSubView('performance');
        }}
      />
    );
  }

  if (subView === 'performance' && selectedParticipation) {
    return (
      <PoolPerformanceView
        locale={locale}
        dict={dict}
        participation={selectedParticipation}
        onBack={() => setSubView('my-pools')}
      />
    );
  }

  return (
    <PoolOverviewView
      locale={locale}
      dict={dict}
      pools={pools}
      onOpenMyPools={() => setSubView('my-pools')}
      onParticipate={(pool) => {
        if (pool) setSelectedPoolId(pool.id);
        setSubView('participation');
      }}
      onInspectPool={(pool) => {
        setSelectedPoolId(pool.id);
        setSubView('details');
      }}
    />
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 1. Pool Overview (matches step_694_media_4)                                */
/* ────────────────────────────────────────────────────────────────────────── */

function PoolOverviewView({
  locale,
  dict,
  pools,
  onOpenMyPools,
  onParticipate,
  onInspectPool,
}: {
  locale: Locale;
  dict: Dictionary;
  pools: readonly ParticipationPoolConfig[];
  onOpenMyPools: () => void;
  onParticipate: (pool?: ParticipationPoolConfig) => void;
  onInspectPool: (pool: ParticipationPoolConfig) => void;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.pools.overview;

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PoolCapacityFilter>('all');

  const featuredPool = pools.find((p) => p.featured) ?? pools[0];

  const filteredPools = pools.filter((pool) => {
    const isFull = pool.availability === 'full';
    if (filter === 'available' && isFull) return false;
    if (filter === 'full' && !isFull) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      const hay =
        `${pool.titleFa} ${pool.titleEn} ${pool.shortTitleFa ?? ''} ${pool.shortTitleEn ?? ''} ${pool.assetCode}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
          <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button type="button" variant="secondary" size="sm" onClick={onOpenMyPools}>
            <Layers className="h-4 w-4" />
            <span>{copy.myPoolsBtn}</span>
          </Button>
          <Button
            type="button"
            variant="lime"
            size="sm"
            onClick={() => onParticipate(featuredPool)}
          >
            <Plus className="h-4 w-4" />
            <span>{copy.participateBtn}</span>
          </Button>
        </div>
      </div>

      <DemoNoticeBanner text={dict.dashboard.pools.disclaimer} />

      {/* Featured Pool Hero Banner */}
      {featuredPool && (
        <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-brand-lime/30 bg-gradient-to-br from-brand-bg to-brand-surface p-6 lg:grid-cols-12 shadow-lg">
          <div className="flex flex-col gap-2.5 lg:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lime">{copy.featuredBadge}</Badge>
              <Badge variant="warning">{copy.riskConfigBadge}</Badge>
            </div>
            <h3 className="text-lg font-bold text-brand-text md:text-xl">
              {getPoolTitle(featuredPool, locale)}
            </h3>
            <p className="text-xs leading-6 text-brand-text-muted max-w-2xl">
              {isRtl ? featuredPool.descriptionFa : featuredPool.descriptionEn}
            </p>
          </div>

          <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-elevated p-4 lg:col-span-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-brand-text-muted">{copy.assetLabel}</span>
              <span className="font-semibold text-brand-text">
                {featuredPool.assetCode} ({copy.configurableValue})
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-brand-text-muted">{copy.minParticipationLabel}</span>
              <span className="font-mono font-semibold text-brand-text" dir="ltr">
                {featuredPool.minAmount ?? copy.configurableValue}
              </span>
            </div>
            <Button
              type="button"
              variant="lime"
              size="md"
              className="w-full"
              onClick={() => onInspectPool(featuredPool)}
            >
              {copy.viewTermsBtn}
            </Button>
          </div>
        </section>
      )}

      {/* Search & Capacity Filters */}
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
          {(
            [
              { id: 'all', label: copy.filterAll },
              { id: 'available', label: copy.filterAvailable },
              { id: 'full', label: copy.filterFull },
            ] as const
          ).map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => setFilter(chip.id)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                filter === chip.id
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                  : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </section>

      {/* Pool Listing Rows */}
      {filteredPools.length === 0 ? (
        <EmptyState
          title={copy.emptyFilterTitle}
          description={copy.emptyFilterDesc}
          actionLabel={copy.filterAll}
          onAction={() => {
            setFilter('all');
            setQuery('');
          }}
        />
      ) : (
        <section className="divide-y divide-brand-border rounded-2xl border border-brand-border bg-brand-surface">
          {filteredPools.map((pool) => {
            const isFull = pool.availability === 'full';
            return (
              <div
                key={pool.id}
                className="flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center"
              >
                <div className="flex flex-col gap-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-sm font-bold text-brand-text">
                      {getPoolShortTitle(pool, locale)}
                    </h4>
                    <Badge variant={isFull ? 'secondary' : 'positive'}>
                      {isFull ? copy.fullBadge : copy.availableBadge}
                    </Badge>
                  </div>
                  <p className="text-xs text-brand-text-muted">
                    {isRtl ? pool.descriptionFa : pool.descriptionEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-6 shrink-0 text-xs">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-brand-text-muted">{copy.assetLabel}</span>
                    <span className="font-mono font-semibold text-brand-text">
                      {pool.assetCode}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-brand-text-muted">
                      {copy.minParticipationLabel}
                    </span>
                    <span className="font-mono font-semibold text-brand-text" dir="ltr">
                      {pool.minAmount ?? copy.configurableValue}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-brand-text-muted">{copy.capacityLabel}</span>
                    <span
                      className={`font-semibold ${
                        isFull ? 'text-brand-text-muted' : 'text-brand-lime'
                      }`}
                    >
                      {isFull ? copy.capacityClosed : copy.capacityOpen}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[11px] text-brand-text-muted">{copy.riskLabel}</span>
                    <Badge variant={pool.riskLevel === 'medium' ? 'warning' : 'lime-outline'}>
                      {pool.riskLevel === 'medium' ? copy.riskMedium : copy.riskLowMedium}
                    </Badge>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => onInspectPool(pool)}
                  >
                    {copy.detailsBtn}
                  </Button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 2. Pool Details (matches step_694_media_5)                                 */
/* ────────────────────────────────────────────────────────────────────────── */

function PoolDetailsView({
  locale,
  dict,
  pool,
  onBack,
  onStartParticipation,
}: {
  locale: Locale;
  dict: Dictionary;
  pool: ParticipationPoolConfig;
  onBack: () => void;
  onStartParticipation: () => void;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.pools.details;
  const isFull = pool.availability === 'full';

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
              {copy.titlePrefix} — {getPoolShortTitle(pool, locale)}
            </h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
          </div>
        </div>

        <Button
          type="button"
          variant="lime"
          size="md"
          disabled={isFull}
          onClick={onStartParticipation}
        >
          {isFull ? copy.fullDisabledCta : copy.startCta}
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="flex flex-col gap-6 lg:col-span-8">
          <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">{copy.howItWorksTitle}</h3>
            <p className="text-sm leading-6 text-brand-text-muted">{copy.howItWorksDesc}</p>

            <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-brand-text">{copy.chartTitle}</span>
                <span className="text-[11px] text-brand-text-muted">{copy.chartTag}</span>
              </div>
              <svg viewBox="0 0 600 150" className="h-36 w-full" aria-label={copy.chartTitle}>
                <line x1="0" y1="50" x2="600" y2="50" stroke="#343D3E" strokeDasharray="4 4" />
                <line x1="0" y1="100" x2="600" y2="100" stroke="#343D3E" strokeDasharray="4 4" />
                <polyline
                  fill="none"
                  stroke="#B8E45A"
                  strokeWidth="2.5"
                  points="10,120 110,115 210,104 310,108 410,92 510,84 590,74"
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
          <h3 className="text-base font-semibold text-brand-text">{copy.termsTitle}</h3>
          <div className="flex flex-col divide-y divide-brand-border text-xs">
            <div className="flex items-center justify-between py-3">
              <span className="text-brand-text-muted">{copy.assetReqLabel}</span>
              <span className="font-semibold text-brand-text">
                {pool.assetCode} ({copy.assetReqValue})
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-brand-text-muted">{copy.entryRulesLabel}</span>
              <span className="font-semibold text-brand-text">
                {dict.dashboard.pools.overview.configurableValue}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-brand-text-muted">{copy.exitRulesLabel}</span>
              <span className="font-semibold text-brand-text">{copy.exitRulesValue}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-brand-text-muted">{copy.feeLabel}</span>
              <span className="font-semibold text-brand-text">
                {dict.dashboard.pools.overview.configurableValue}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-brand-text-muted">{copy.lockupLabel}</span>
              <span className="font-semibold text-brand-text">
                {dict.dashboard.pools.overview.configurableValue}
              </span>
            </div>
          </div>

          <Button
            type="button"
            variant="lime"
            size="lg"
            className="w-full"
            disabled={isFull}
            onClick={onStartParticipation}
          >
            {isFull ? copy.fullDisabledCta : copy.participateCta}
          </Button>
        </aside>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 3. Pool Participation (matches step_694_media_2)                           */
/* ────────────────────────────────────────────────────────────────────────── */

function PoolParticipationView({
  locale,
  dict,
  pools,
  balances,
  initialPoolId,
  onBack,
  onCancel,
  onViewMyPools,
  onUpdated,
}: {
  locale: Locale;
  dict: Dictionary;
  pools: readonly ParticipationPoolConfig[];
  balances: readonly Balance[];
  initialPoolId?: string;
  onBack: () => void;
  onCancel: () => void;
  onViewMyPools: () => void;
  onUpdated: () => Promise<void>;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.pools.participation;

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

  const initialPool =
    pools.find((p) => p.id === initialPoolId) ??
    pools.find((p) => p.availability !== 'full') ??
    pools[0];

  const [previewState, setPreviewState] = useState<PoolPreviewState>('default');
  const [selectedPoolId, setSelectedPoolId] = useState<string>(initialPool?.id ?? 'pool-usdt');
  const [assetCode, setAssetCode] = useState<CurrencyCode>(
    initialPool?.assetCode ?? fallbackBalances[0]?.code ?? 'USDT'
  );
  const [amount, setAmount] = useState<string>(initialPool?.allocationAmount ?? '250.00');
  const [ackChecked, setAckChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successDone, setSuccessDone] = useState(false);

  const selectedPool = pools.find((p) => p.id === selectedPoolId) ?? pools[0];
  const activeBalance =
    fallbackBalances.find((b) => b.code === assetCode) ?? fallbackBalances[0];
  const precision = ASSET_PRECISION[activeBalance.code] ?? 2;

  const previewMath = calculateAllocationPreview(activeBalance.available, amount, precision);

  const handleStateToggle = (next: PoolPreviewState) => {
    setPreviewState(next);
    setSuccessDone(false);
    if (next === 'insufficient') setErrorMsg(copy.errInsufficient);
    else if (next === 'failed') setErrorMsg(copy.errFailed);
    else setErrorMsg(null);
  };

  const handlePoolChange = (nextId: string) => {
    setSelectedPoolId(nextId);
    const nextPool = pools.find((p) => p.id === nextId);
    if (nextPool) {
      setAssetCode(nextPool.assetCode);
      setAmount(nextPool.allocationAmount);
    }
    setErrorMsg(null);
    setSuccessDone(false);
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
    if (selectedPool?.availability === 'full') {
      setErrorMsg(copy.errPoolFull);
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
      const res = await fetch('/api/v1/pools', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poolId: selectedPoolId,
          allocationAmount: amount.trim(),
          assetCode: activeBalance.code,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ pool: ParticipationPoolConfig }>;
      if (!res.ok || !json.success) {
        if (!json.success && json.error.code === 'INSUFFICIENT_BALANCE') {
          setErrorMsg(copy.errInsufficient);
        } else if (!json.success && json.error.code === 'POOL_FULL') {
          setErrorMsg(copy.errPoolFull);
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
              <Button type="button" variant="lime" size="sm" onClick={onViewMyPools}>
                {copy.viewMyPoolsBtn}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pool-select-input" className="text-xs font-semibold text-brand-text">
                {copy.step1Label}
              </label>
              <Select
                id="pool-select-input"
                value={selectedPoolId}
                onChange={(e) => handlePoolChange(e.target.value)}
              >
                {pools.map((p) => (
                  <option key={p.id} value={p.id}>
                    {getPoolShortTitle(p, locale)}
                  </option>
                ))}
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pool-asset-input" className="text-xs font-semibold text-brand-text">
                {copy.step2Label}
              </label>
              <Select
                id="pool-asset-input"
                value={activeBalance.code}
                onChange={(e) => {
                  setAssetCode(e.target.value as CurrencyCode);
                  setPreviewState('default');
                  setErrorMsg(null);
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
              <label htmlFor="pool-amount-input" className="text-xs font-semibold text-brand-text">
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
              id="pool-amount-input"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (previewState !== 'default') setPreviewState('default');
                setErrorMsg(null);
              }}
              className="font-mono tabular-nums"
            />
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
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.currentWalletBalance}</span>
              <span className="font-mono text-brand-text tabular-nums" dir="ltr">
                {previewMath.formattedAvailable} {activeBalance.code}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.participationAmount}</span>
              <span className="font-mono text-brand-text tabular-nums" dir="ltr">
                {previewMath.formattedRequested} {activeBalance.code}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.applicableFee}</span>
              <span className="font-semibold text-brand-text">
                {dict.dashboard.pools.overview.configurableValue}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">{copy.remainingBalance}</span>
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
/* 4. My Pools (matches step_694_media_3)                                     */
/* ────────────────────────────────────────────────────────────────────────── */

function MyPoolsView({
  locale,
  dict,
  participations,
  onBackOverview,
  onNewParticipation,
  onOpenPerformance,
}: {
  locale: Locale;
  dict: Dictionary;
  participations: readonly UserPoolParticipation[];
  onBackOverview: () => void;
  onNewParticipation: () => void;
  onOpenPerformance: (p: UserPoolParticipation) => void;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.pools.myPools;

  const [previewEmpty, setPreviewEmpty] = useState(false);

  const showEmpty = previewEmpty || participations.length === 0;

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackOverview}
            aria-label={copy.backBtn}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
          >
            <BackArrow className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-brand-text truncate">{copy.title}</h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewEmpty(false)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              !previewEmpty
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {copy.listBtn}
          </button>
          <button
            type="button"
            onClick={() => setPreviewEmpty(true)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              previewEmpty
                ? 'bg-brand-bg border border-brand-lime/60 text-brand-text'
                : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {copy.emptyBtn}
          </button>
          <Button type="button" variant="lime" size="sm" onClick={onNewParticipation}>
            {copy.newParticipationBtn}
          </Button>
        </div>
      </div>

      {showEmpty ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          actionLabel={copy.viewPoolsBtn}
          onAction={onBackOverview}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>{copy.colPoolName}</TableHead>
                <TableHead>{copy.colAsset}</TableHead>
                <TableHead>{copy.colAllocated}</TableHead>
                <TableHead>{copy.colDate}</TableHead>
                <TableHead>{copy.colStatus}</TableHead>
                <TableHead>{copy.colEstValue}</TableHead>
                <TableHead>{copy.colActions}</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {participations.map((part) => (
                <TableRow key={part.id}>
                  <TableCell className="font-semibold text-brand-text">
                    {isRtl ? part.poolTitleFa : part.poolTitleEn}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-brand-text-muted">
                    {part.assetCode}
                  </TableCell>
                  <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                    {part.allocatedAmount}
                  </TableCell>
                  <TableCell className="text-xs text-brand-text-muted tabular-nums">
                    {isRtl ? part.dateFa : part.dateEn}
                  </TableCell>
                  <TableCell>
                    <Badge variant={part.status === 'active' ? 'positive' : 'warning'}>
                      {part.status === 'active' ? copy.statusActive : copy.statusPending}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                    {part.estimatedValue} {part.assetCode}
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => onOpenPerformance(part)}
                      className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                    >
                      {copy.detailsLink}
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      )}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────── */
/* 5. Pool Performance (matches step_694_media_0)                             */
/* ────────────────────────────────────────────────────────────────────────── */

function PoolPerformanceView({
  locale,
  dict,
  participation,
  onBack,
}: {
  locale: Locale;
  dict: Dictionary;
  participation: UserPoolParticipation;
  onBack: () => void;
}) {
  const isRtl = locale === 'fa';
  const BackArrow = isRtl ? ArrowRight : ArrowLeft;
  const copy = dict.dashboard.pools.performance;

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
              {copy.titlePrefix} —{' '}
              {isRtl ? participation.poolTitleFa : participation.poolTitleEn}
            </h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
          </div>
        </div>

        <Badge variant="muted">
          {participation.exitSupported ? copy.exitSupportedBadge : copy.exitDisabledBadge}
        </Badge>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiPrincipal}</span>
          <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
            {participation.allocatedAmount} {participation.assetCode}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiEstValue}</span>
          <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
            {participation.estimatedValue} {participation.assetCode}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiRealized}</span>
          <span className="font-mono text-xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {participation.realizedResult}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiUnrealized}</span>
          <span className="font-mono text-xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {participation.unrealizedResult}
          </span>
        </div>
      </section>

      {/* Participation Trend Chart */}
      <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-base font-semibold text-brand-text">{copy.chartTitle}</h3>
        <svg viewBox="0 0 600 160" className="h-40 w-full" aria-label={copy.chartTitle}>
          <line x1="0" y1="40" x2="600" y2="40" stroke="#343D3E" strokeDasharray="4 4" />
          <line x1="0" y1="80" x2="600" y2="80" stroke="#343D3E" strokeDasharray="4 4" />
          <line x1="0" y1="120" x2="600" y2="120" stroke="#343D3E" strokeDasharray="4 4" />
          <polyline
            fill="none"
            stroke="#B8E45A"
            strokeWidth="2.5"
            points="10,130 110,124 210,116 310,110 410,98 510,88 590,74"
          />
        </svg>
      </section>

      {/* Pool Activity History */}
      <section className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-base font-semibold text-brand-text">{copy.historyTitle}</h3>
        <Table>
          <TableHeader>
            <tr>
              <TableHead>{copy.colDate}</TableHead>
              <TableHead>{copy.colEvent}</TableHead>
              <TableHead>{copy.colAmount}</TableHead>
              <TableHead>{copy.colStatus}</TableHead>
            </tr>
          </TableHeader>
          <TableBody>
            {participation.events.map((ev) => (
              <TableRow key={ev.id}>
                <TableCell className="text-xs text-brand-text-muted tabular-nums">
                  {isRtl ? ev.dateFa : ev.dateEn}
                </TableCell>
                <TableCell className="text-xs font-medium text-brand-text">
                  {isRtl ? ev.descFa : ev.descEn}
                </TableCell>
                <TableCell className="font-mono text-xs tabular-nums" dir="ltr">
                  {ev.amount}
                </TableCell>
                <TableCell>
                  <Badge variant={ev.status === 'recorded' ? 'positive' : 'warning'}>
                    {ev.status === 'recorded' ? copy.statusRecorded : copy.statusPending}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </div>
  );
}
