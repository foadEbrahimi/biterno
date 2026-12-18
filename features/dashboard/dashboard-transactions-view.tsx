'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileSpreadsheet,
  Info,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
  computeFinancialReportSummary,
  computeTransactionSummary,
  filterTransactions,
  paginateItems,
  type ReportTimeRange,
  type TransactionFilterCategory,
} from '@/lib/finance/dashboard-metrics';
import type { Dictionary } from '@/messages';
import type { Locale, Transaction, TransactionStatus } from '@/types/domain';
import type { DashboardTab } from './types';

const PAGE_SIZE = 5;

type TransactionsSubView = 'list' | 'reports' | 'details';

function getStatusBadgeVariant(status: TransactionStatus) {
  switch (status) {
    case 'success':
      return 'positive' as const;
    case 'pending':
      return 'warning' as const;
    case 'failed':
      return 'negative' as const;
    case 'cancelled':
    default:
      return 'secondary' as const;
  }
}

export function DashboardTransactionsView({
  locale,
  dict,
  transactions,
  initialTxRef,
  onNavigateTab,
}: {
  locale: Locale;
  dict: Dictionary;
  transactions: readonly Transaction[];
  initialTxRef?: string | null;
  onNavigateTab?: (tab: DashboardTab) => void;
}) {
  const isRtl = locale === 'fa';
  const copy = dict.dashboard.transactions;
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const initialMatchedTx = initialTxRef
    ? transactions.find((t) => t.referenceCode === initialTxRef || t.id === initialTxRef) ?? null
    : null;

  const [subView, setSubView] = useState<TransactionsSubView>(
    initialMatchedTx ? 'details' : 'list'
  );
  const [selectedTxId, setSelectedTxId] = useState<string | null>(initialMatchedTx?.id ?? null);
  const [copiedRef, setCopiedRef] = useState<boolean>(false);

  const [category, setCategory] = useState<TransactionFilterCategory>('all');
  const [assetFilter, setAssetFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [query, setQuery] = useState<string>('');
  const [page, setPage] = useState<number>(1);
  const [previewEmpty, setPreviewEmpty] = useState<boolean>(false);

  const [reportRange, setReportRange] = useState<ReportTimeRange>('30d');
  const [exportedNotice, setExportedNotice] = useState<boolean>(false);

  const selectedTx = useMemo(
    () => (selectedTxId ? transactions.find((t) => t.id === selectedTxId) ?? null : null),
    [transactions, selectedTxId]
  );

  const summary = useMemo(() => computeTransactionSummary(transactions), [transactions]);

  const filtered = useMemo(() => {
    if (previewEmpty) return [];
    return filterTransactions(transactions, {
      category,
      asset: assetFilter,
      status: statusFilter,
      query,
    });
  }, [transactions, category, assetFilter, statusFilter, query, previewEmpty]);

  const paginated = useMemo(
    () => paginateItems(filtered, page, PAGE_SIZE),
    [filtered, page]
  );

  const reportSummary = useMemo(
    () => computeFinancialReportSummary(filtered, reportRange),
    [filtered, reportRange]
  );

  const categoryChips: readonly { id: TransactionFilterCategory; label: string }[] = [
    { id: 'all', label: copy.allTypes },
    { id: 'convert', label: copy.types.convert },
    { id: 'deposit', label: copy.types.deposit },
    { id: 'withdraw', label: copy.types.withdraw },
    { id: 'bot', label: copy.types.bot },
    { id: 'pool', label: copy.types.pool },
  ];

  const resetFilters = () => {
    setPreviewEmpty(false);
    setCategory('all');
    setAssetFilter('all');
    setStatusFilter('all');
    setQuery('');
    setPage(1);
  };

  const handleExportCsv = () => {
    const header = [
      'ID',
      'Type',
      'Title',
      'Asset',
      'Amount',
      'Date',
      'Status',
      'Tracking ID',
    ].join(',');
    const rows = filtered.map((tx) =>
      [
        tx.id,
        tx.type,
        `"${(isRtl ? tx.titleFa : tx.titleEn).replaceAll('"', '""')}"`,
        `"${tx.asset}"`,
        `"${tx.amountDisplay}"`,
        `"${isRtl ? tx.dateFa : tx.dateEn}"`,
        tx.status,
        tx.referenceCode,
      ].join(',')
    );
    const csvContent = `\uFEFF${[header, ...rows].join('\n')}`;
    try {
      if (typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `biterno-demo-report-${reportRange}-${locale}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } finally {
      setExportedNotice(true);
    }
  };

  // ==================== 1. FINANCIAL REPORTS VIEW ====================
  if (subView === 'reports') {
    return (
      <div className="flex flex-col gap-6 max-w-6xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSubView('list')}
              aria-label={copy.reportsView.backAria}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-brand-text">{copy.reportsView.title}</h2>
              <p className="mt-0.5 text-xs text-brand-text-muted">{copy.reportsView.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select
              aria-label={copy.reportsView.rangeAria}
              value={reportRange}
              onChange={(e) => setReportRange(e.target.value as ReportTimeRange)}
              className="h-9 py-1.5 text-xs min-w-[165px]"
            >
              <option value="30d">{copy.reportsView.range30d}</option>
              <option value="90d">{copy.reportsView.range90d}</option>
            </Select>
            <Button type="button" variant="secondary" size="sm" onClick={handleExportCsv}>
              <Download className="h-4 w-4" />
              <span>{copy.reportsView.exportBtn}</span>
            </Button>
          </div>
        </div>

        {/* Export Info Note */}
        {exportedNotice && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-elevated p-3 text-xs text-brand-text-muted"
          >
            <Info className="h-4 w-4 shrink-0 text-brand-lime" />
            <span>{copy.reportsView.exportNote}</span>
          </div>
        )}

        {/* 3 KPI Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm">
            <span className="text-xs text-brand-text-muted">{copy.reportsView.kpiDeposits}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
                {reportSummary.depositsTomanDisplay}
              </span>
              <span className="text-xs text-brand-text-muted">{copy.reportsView.tomanUnit}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm">
            <span className="text-xs text-brand-text-muted">
              {copy.reportsView.kpiWithdrawals}
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
                {reportSummary.withdrawalsTomanDisplay}
              </span>
              <span className="text-xs text-brand-text-muted">{copy.reportsView.tomanUnit}</span>
            </div>
          </div>
          <div className="flex flex-col gap-1.5 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm">
            <span className="text-xs text-brand-text-muted">{copy.reportsView.kpiConvertVol}</span>
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-bold text-brand-lime tabular-nums" dir="ltr">
                {reportSummary.convertVolumeTomanDisplay}
              </span>
              <span className="text-xs text-brand-text-muted">{copy.reportsView.tomanUnit}</span>
            </div>
          </div>
        </section>

        {/* Chart + Asset Breakdown Grid */}
        <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-brand-text">
                {copy.reportsView.chartTitle}
              </h3>
              <span className="text-xs text-brand-text-muted">{copy.reportsView.chartTag}</span>
            </div>

            <svg
              viewBox="0 0 600 170"
              className="h-44 w-full"
              aria-label={copy.reportsView.chartTitle}
            >
              <line x1="0" y1="45" x2="600" y2="45" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="0" y1="90" x2="600" y2="90" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="0" y1="135" x2="600" y2="135" stroke="#343D3E" strokeDasharray="4 4" />
              <polyline
                fill="none"
                stroke="#B8E45A"
                strokeWidth="2.5"
                points={reportSummary.chartPoints}
              />
            </svg>

            <div className="flex items-center justify-between border-t border-brand-border pt-3 text-xs text-brand-text-muted">
              <span>{copy.reportsView.recordsIncluded}</span>
              <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                {reportSummary.totalRecords}
              </span>
            </div>
          </div>

          <aside className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:col-span-4">
            <h3 className="text-base font-bold text-brand-text">
              {copy.reportsView.breakdownTitle}
            </h3>
            <div className="flex flex-col divide-y divide-brand-border text-xs">
              {reportSummary.breakdown.map((item) => {
                const label =
                  copy.reportsView.breakdownItems[
                    item.code as keyof typeof copy.reportsView.breakdownItems
                  ] ?? item.code;
                return (
                  <div key={item.code} className="flex items-center justify-between py-3">
                    <span className="text-brand-text">{label}</span>
                    <span className="font-mono font-semibold text-brand-lime tabular-nums" dir="ltr">
                      {item.pct}
                    </span>
                  </div>
                );
              })}
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={() => setSubView('list')}>
              {copy.reportsView.backToHistoryBtn}
            </Button>
          </aside>
        </section>
      </div>
    );
  }

  // ==================== 2. TRANSACTION DETAILS VIEW ====================
  if (subView === 'details' && selectedTx) {
    const handleCopyTrackingId = () => {
      void navigator.clipboard?.writeText(selectedTx.referenceCode);
      setCopiedRef(true);
    };

    const timelineSteps =
      selectedTx.status === 'success'
        ? [
            { label: copy.detailsView.timelineStep1, dotClass: 'bg-brand-success' },
            { label: copy.detailsView.timelineStep2, dotClass: 'bg-brand-success' },
            { label: copy.detailsView.timelineStep3, dotClass: 'bg-brand-lime' },
          ]
        : selectedTx.status === 'pending'
          ? [
              { label: copy.detailsView.timelineStep1, dotClass: 'bg-brand-success' },
              { label: copy.detailsView.timelinePendingNote, dotClass: 'bg-brand-warning' },
            ]
          : [
              { label: copy.detailsView.timelineStep1, dotClass: 'bg-brand-success' },
              { label: copy.detailsView.timelineFailedNote, dotClass: 'bg-brand-danger' },
            ];

    return (
      <div className="flex flex-col gap-6 max-w-5xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSubView('list')}
              aria-label={copy.detailsView.backAria}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-elevated text-brand-text hover:border-brand-lime cursor-pointer"
            >
              <BackIcon className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-xl font-bold text-brand-text">{copy.detailsView.title}</h2>
              <p className="mt-0.5 text-xs text-brand-text-muted">
                <span className="font-mono" dir="ltr">
                  {selectedTx.referenceCode}
                </span>{' '}
                {copy.detailsView.demoSuffix}
              </p>
            </div>
          </div>

          <Button type="button" variant="lime" size="sm" onClick={handleCopyTrackingId}>
            <Copy className="h-3.5 w-3.5" />
            <span>{copy.detailsView.copyRefBtn}</span>
          </Button>
        </div>

        {copiedRef && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-xl border border-brand-success/40 bg-positive-surface p-3 text-xs text-brand-success"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{copy.detailsView.copiedToast}</span>
          </div>
        )}

        <section className="grid grid-cols-1 items-start gap-6 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-sm lg:grid-cols-12">
          {/* 7-col Details Summary */}
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-brand-border pb-4">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-brand-text-muted">
                  {copy.detailsView.operationTypeLabel}
                </span>
                <span className="text-lg font-bold text-brand-text">
                  {isRtl ? selectedTx.titleFa : selectedTx.titleEn}
                </span>
              </div>
              <Badge variant={getStatusBadgeVariant(selectedTx.status)}>
                {copy.status[selectedTx.status]}
              </Badge>
            </div>

            <div className="flex flex-col divide-y divide-brand-border text-xs sm:text-sm">
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.assetAmountLabel}</span>
                <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                  {selectedTx.amountDisplay}
                  {selectedTx.asset.includes('→') ? ` (${selectedTx.asset})` : ''}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.dateTimeLabel}</span>
                <span className="text-brand-text tabular-nums">
                  {isRtl ? selectedTx.dateFa : selectedTx.dateEn}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.trackingIdLabel}</span>
                <span className="font-mono font-semibold text-brand-lime" dir="ltr">
                  {selectedTx.referenceCode}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.feeLabel}</span>
                <span className="font-mono text-brand-text">
                  {selectedTx.feeDisplay ?? copy.detailsView.configurableValue}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.originDestLabel}</span>
                <span className="text-brand-text">
                  {selectedTx.channelOrMethod ?? copy.detailsView.internalWalletValue}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3 py-3">
                <span className="text-brand-text-muted">{copy.detailsView.networkLabel}</span>
                <span className="text-brand-text">{copy.detailsView.networkConfigurableValue}</span>
              </div>
            </div>
          </div>

          {/* 5-col Timeline & Actions */}
          <aside className="flex flex-col gap-4 rounded-xl border border-brand-border bg-brand-bg p-5 lg:col-span-5">
            <h3 className="text-base font-bold text-brand-text">
              {copy.detailsView.timelineTitle}
            </h3>
            <ol className="flex flex-col gap-3 text-xs sm:text-sm text-brand-text">
              {timelineSteps.map((step) => (
                <li key={step.label} className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${step.dotClass}`} />
                  <span>{step.label}</span>
                </li>
              ))}
            </ol>

            {(selectedTx.noteFa || selectedTx.noteEn) && (
              <p className="rounded-lg border border-brand-border bg-brand-surface p-3 text-xs text-brand-text-muted">
                {isRtl ? selectedTx.noteFa : selectedTx.noteEn}
              </p>
            )}

            <div className="flex flex-col gap-2.5 border-t border-brand-border pt-4">
              {onNavigateTab && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onNavigateTab('wallet')}
                >
                  {copy.detailsView.viewWalletBtn}
                </Button>
              )}
              <Button type="button" variant="secondary" onClick={() => setSubView('list')}>
                {copy.detailsView.backToHistoryBtn}
              </Button>
            </div>
          </aside>
        </section>
      </div>
    );
  }

  // ==================== 3. TRANSACTION HISTORY LIST VIEW ====================
  const showingText = copy.showingRange
    .replace('{start}', String(paginated.startIndex))
    .replace('{end}', String(paginated.endIndex))
    .replace('{total}', String(paginated.totalItems));

  return (
    <div className="flex flex-col gap-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-brand-border/70 pb-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{copy.title}</h2>
          <p className="mt-0.5 text-xs text-brand-text-muted">{copy.subtitle}</p>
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
            {copy.listViewBtn}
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
            {copy.emptyViewBtn}
          </button>
          <Button
            type="button"
            variant="lime"
            size="sm"
            onClick={() => {
              setExportedNotice(false);
              setSubView('reports');
            }}
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>{copy.reportsBtn}</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiTotal}</span>
          <span className="font-mono text-2xl font-bold text-brand-text tabular-nums" dir="ltr">
            {summary.total}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiSuccess}</span>
          <span className="font-mono text-2xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {summary.success}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiPending}</span>
          <span
            className="font-mono text-2xl font-bold text-brand-warning tabular-nums"
            dir="ltr"
          >
            {summary.pending}
          </span>
        </div>
        <div className="flex flex-col gap-1 rounded-2xl border border-brand-border bg-brand-surface p-4">
          <span className="text-xs text-brand-text-muted">{copy.kpiFailed}</span>
          <span
            className="font-mono text-2xl font-bold text-brand-danger tabular-nums"
            dir="ltr"
          >
            {summary.failedOrCancelled}
          </span>
        </div>
      </section>

      {/* Filters Section */}
      <section className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-4">
        <div className="flex flex-wrap items-center gap-2">
          {categoryChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => {
                setPreviewEmpty(false);
                setCategory(chip.id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                category === chip.id && !previewEmpty
                  ? 'bg-brand-bg border border-brand-lime/60 text-brand-lime'
                  : 'bg-brand-elevated text-brand-text-muted hover:text-brand-text'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 items-center">
          <div className="relative sm:col-span-2">
            <Search
              className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
                isRtl ? 'right-3' : 'left-3'
              }`}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setPreviewEmpty(false);
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={copy.searchRefPlaceholder}
              aria-label={copy.searchRefPlaceholder}
              className={`h-10 w-full rounded-lg border border-brand-border bg-brand-bg py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
                isRtl ? 'pr-9 pl-3' : 'pl-9 pr-3'
              }`}
            />
          </div>

          <Select
            aria-label={copy.colAsset}
            className="h-10 py-1.5 text-xs"
            value={assetFilter}
            onChange={(e) => {
              setPreviewEmpty(false);
              setAssetFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">{copy.allAssetsOpt}</option>
            <option value="USDT">USDT</option>
            <option value="IRR">IRR</option>
            <option value="BTC">BTC</option>
            <option value="USD">USD</option>
          </Select>

          <Select
            aria-label={copy.colStatus}
            className="h-10 py-1.5 text-xs"
            value={statusFilter}
            onChange={(e) => {
              setPreviewEmpty(false);
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">{copy.allStatusesOpt}</option>
            <option value="success">{copy.status.success}</option>
            <option value="pending">{copy.status.pending}</option>
            <option value="failed">{copy.status.failed}</option>
            <option value="cancelled">{copy.status.cancelled}</option>
          </Select>
        </div>
      </section>

      {/* Table or Empty State */}
      {filtered.length === 0 ? (
        <EmptyState
          title={copy.emptyTitle}
          description={copy.emptyDesc}
          actionLabel={copy.resetFiltersBtn}
          onAction={resetFilters}
        />
      ) : (
        <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>{copy.colTitle}</TableHead>
                <TableHead>{copy.colAsset}</TableHead>
                <TableHead>{copy.colAmount}</TableHead>
                <TableHead>{copy.colDate}</TableHead>
                <TableHead>{copy.colStatus}</TableHead>
                <TableHead>{copy.colRef}</TableHead>
                <TableHead>{copy.colDetails}</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {paginated.items.map((tx) => (
                <TableRow key={tx.id}>
                  <TableCell className="font-medium text-brand-text">
                    {isRtl ? tx.titleFa : tx.titleEn}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-brand-text-muted" dir="ltr">
                    {tx.asset}
                  </TableCell>
                  <TableCell className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                    {tx.amountDisplay}
                  </TableCell>
                  <TableCell className="text-xs text-brand-text-muted tabular-nums">
                    {isRtl ? tx.dateFa : tx.dateEn}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(tx.status)}>
                      {copy.status[tx.status]}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-brand-text-muted" dir="ltr">
                    {tx.referenceCode}
                  </TableCell>
                  <TableCell>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTxId(tx.id);
                        setCopiedRef(false);
                        setSubView('details');
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{copy.viewBtn}</span>
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Pagination Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-brand-border bg-brand-bg px-5 py-3 text-xs text-brand-text-muted">
            <span>{showingText}</span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={paginated.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {copy.prevPage}
              </Button>
              {Array.from({ length: paginated.totalPages }, (_, i) => i + 1).map((pNum) => (
                <button
                  key={pNum}
                  type="button"
                  onClick={() => setPage(pNum)}
                  className={`h-8 min-w-[32px] rounded-lg px-2.5 text-xs font-semibold cursor-pointer ${
                    paginated.page === pNum
                      ? 'bg-brand-lime text-brand-on-lime'
                      : 'border border-brand-border bg-brand-surface text-brand-text hover:border-brand-lime'
                  }`}
                >
                  {pNum}
                </button>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={paginated.page >= paginated.totalPages}
                onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
              >
                {copy.nextPage}
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
