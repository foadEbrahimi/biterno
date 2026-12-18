'use client';

import React, { useState } from 'react';
import Decimal from 'decimal.js';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpFromLine,
  Bookmark,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Hourglass,
  Search,
  ShieldCheck,
  XCircle,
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
import { Tabs, type TabOption } from '@/components/ui/tabs';
import {
  ASSET_PRECISION,
  formatDecimalDisplay,
  isValidPositiveDecimal,
  normalizeDecimalInput,
} from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type {
  ApiResponse,
  Balance,
  CurrencyCode,
  DepositRequest,
  Locale,
  SavedAddress,
  Transaction,
  Wallet,
  WithdrawalRequest,
} from '@/types/domain';
import type { DashboardTab } from './types';

type WalletCategoryFilter = 'all' | 'crypto' | 'fiat';

export function DashboardWalletView({
  locale,
  dict,
  wallet,
  transactions,
  selectedAsset,
  onSelectAsset,
  onNavigateTab,
  onStartExchange,
  onGoOperation,
}: {
  locale: Locale;
  dict: Dictionary;
  wallet: Wallet;
  transactions: readonly Transaction[];
  selectedAsset?: string | null;
  onSelectAsset: (code: CurrencyCode | null) => void;
  onNavigateTab: (tab: DashboardTab) => void;
  onStartExchange: (from: CurrencyCode, to: CurrencyCode) => void;
  onGoOperation: (tab: 'deposit' | 'withdraw', asset: CurrencyCode, channel: 'fiat' | 'crypto') => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<WalletCategoryFilter>('all');
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const selectedBalance = selectedAsset
    ? wallet.balances.find((b) => b.code === selectedAsset.toUpperCase())
    : undefined;

  if (selectedBalance) {
    return (
      <DashboardAssetWalletDetailsView
        locale={locale}
        dict={dict}
        balance={selectedBalance}
        transactions={transactions}
        onBack={() => onSelectAsset(null)}
        onDeposit={() =>
          onGoOperation(
            'deposit',
            selectedBalance.code,
            selectedBalance.code === 'IRR' || selectedBalance.code === 'USD' ? 'fiat' : 'crypto'
          )
        }
        onWithdraw={() =>
          onGoOperation(
            'withdraw',
            selectedBalance.code,
            selectedBalance.code === 'IRR' || selectedBalance.code === 'USD' ? 'fiat' : 'crypto'
          )
        }
        onConvert={() =>
          onStartExchange(
            selectedBalance.code,
            selectedBalance.code === 'IRR' ? 'USDT' : 'IRR'
          )
        }
      />
    );
  }

  const filterTabs: readonly TabOption<WalletCategoryFilter>[] = [
    { id: 'all', label: dict.dashboard.wallet.filterAll },
    { id: 'crypto', label: dict.dashboard.wallet.filterCrypto },
    { id: 'fiat', label: dict.dashboard.wallet.filterFiat },
  ];

  const isCryptoCode = (code: CurrencyCode) =>
    code === 'BTC' || code === 'ETH' || code === 'USDT';

  const filteredBalances = previewEmpty
    ? []
    : wallet.balances.filter((b) => {
        if (categoryFilter === 'crypto' && !isCryptoCode(b.code)) return false;
        if (categoryFilter === 'fiat' && isCryptoCode(b.code)) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          return (
            b.code.toLowerCase().includes(q) ||
            b.nameFa.toLowerCase().includes(q) ||
            b.nameEn.toLowerCase().includes(q)
          );
        }
        return true;
      });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">{dict.dashboard.wallet.title}</h2>
          <p className="mt-1 text-xs text-brand-text-muted">{dict.dashboard.wallet.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPreviewEmpty((v) => !v)}
          >
            {dict.dashboard.wallet.previewEmptyBtn}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onNavigateTab('addresses')}
          >
            <Bookmark className="h-3.5 w-3.5" />
            <span>{dict.dashboard.wallet.manageAddressesBtn}</span>
          </Button>
        </div>
      </div>

      {/* Portfolio Summary + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-surface to-brand-bg p-6 lg:col-span-7">
          <div>
            <span className="text-xs font-medium text-brand-text-muted">
              {dict.dashboard.overview.totalAssetLabel}
            </span>
            <div className="mt-1 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-3xl font-extrabold text-brand-text tabular-nums" dir="ltr">
                {formatDecimalDisplay(wallet.totalValueToman, 0)}
              </span>
              <span className="text-sm text-brand-text-muted">{dict.exchange.aside.tomanUnit}</span>
            </div>
            <div className="mt-1 font-mono text-xs text-brand-text-muted tabular-nums" dir="ltr">
              ≈ {formatDecimalDisplay(wallet.totalUsdtEquivalent, 2)} USDT
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-brand-border pt-4 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
              <div className="text-xs text-brand-text-muted">
                {dict.dashboard.overview.availableLabel} ({wallet.availablePct}%)
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-brand-lime tabular-nums" dir="ltr">
                {formatDecimalDisplay(wallet.availableValueToman, 0)} {dict.exchange.aside.tomanUnit}
              </div>
            </div>
            <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
              <div className="text-xs text-brand-text-muted">
                {dict.dashboard.overview.lockedLabel} ({wallet.lockedPct}%)
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-brand-warning tabular-nums" dir="ltr">
                {formatDecimalDisplay(wallet.lockedValueToman, 0)} {dict.exchange.aside.tomanUnit}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-5 sm:grid-cols-3 lg:grid-cols-1">
          <Button variant="lime" onClick={() => onNavigateTab('deposit')} className="justify-start">
            <ArrowDownToLine className="h-4 w-4" />
            <span>{dict.dashboard.wallet.depositBtn}</span>
          </Button>
          <Button
            variant="secondary"
            onClick={() => onNavigateTab('withdraw')}
            className="justify-start"
          >
            <ArrowUpFromLine className="h-4 w-4" />
            <span>{dict.dashboard.wallet.withdrawBtn}</span>
          </Button>
          <Button
            variant="outline"
            onClick={() => onNavigateTab('quick-trade')}
            className="justify-start"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>{dict.dashboard.wallet.convertBtn}</span>
          </Button>
        </div>
      </div>

      {/* Filters + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs options={filterTabs} value={categoryFilter} onChange={setCategoryFilter} />
        <div className="relative w-full sm:w-64">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
              locale === 'fa' ? 'right-3' : 'left-3'
            }`}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={dict.dashboard.wallet.searchPlaceholder}
            aria-label={dict.dashboard.wallet.searchPlaceholder}
            className={`w-full rounded-lg border border-brand-border bg-brand-surface py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
              locale === 'fa' ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>
      </div>

      {/* Wallet Assets Table */}
      {filteredBalances.length === 0 ? (
        <EmptyState
          title={dict.dashboard.wallet.emptyTitle}
          description={dict.dashboard.wallet.emptyDesc}
          actionLabel={dict.dashboard.wallet.filterAll}
          onAction={() => {
            setPreviewEmpty(false);
            setCategoryFilter('all');
            setSearchQuery('');
          }}
        />
      ) : (
        <>
          {/* Mobile Compact Wallet Rows (code_e0ce0f33) */}
          <div className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-brand-surface md:hidden">
            {filteredBalances.map((b) => {
              const isFiat = b.code === 'IRR' || b.code === 'USD';
              return (
                <div key={b.code} className="flex items-center justify-between gap-2 p-3.5">
                  <button
                    type="button"
                    onClick={() => onSelectAsset(b.code)}
                    className="flex flex-col gap-0.5 min-w-0 text-start cursor-pointer"
                  >
                    <span className="text-sm font-semibold text-brand-text truncate">
                      {locale === 'fa' ? b.nameFa : b.nameEn} ({b.code})
                    </span>
                    <span className="font-mono text-xs text-brand-text-muted tabular-nums" dir="ltr">
                      {dict.dashboard.wallet.colAvailable}:{' '}
                      {formatDecimalDisplay(b.available, ASSET_PRECISION[b.code])}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        onGoOperation(
                          b.code === 'IRR' ? 'deposit' : 'withdraw',
                          b.code,
                          isFiat ? 'fiat' : 'crypto'
                        )
                      }
                    >
                      {b.code === 'IRR'
                        ? dict.dashboard.navItems.deposit
                        : dict.dashboard.navItems.withdraw}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => onSelectAsset(b.code)}>
                      {dict.dashboard.wallet.detailsBtn}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-surface md:block">
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>{dict.dashboard.wallet.colAsset}</TableHead>
                  <TableHead>{dict.dashboard.wallet.colAvailable}</TableHead>
                  <TableHead>{dict.dashboard.wallet.colLocked}</TableHead>
                  <TableHead>{dict.dashboard.wallet.colTotal}</TableHead>
                  <TableHead>{dict.dashboard.wallet.colValue}</TableHead>
                  <TableHead>{dict.dashboard.wallet.colShare}</TableHead>
                  <TableHead>{dict.markets.columns.action}</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filteredBalances.map((b) => (
                  <TableRow key={b.code}>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onSelectAsset(b.code)}
                        className="flex items-center gap-2.5 text-start hover:text-brand-lime cursor-pointer"
                      >
                        <span className={`rounded px-2 py-0.5 font-mono text-xs font-bold ${b.badgeClass}`}>
                          {b.code}
                        </span>
                        <span className="font-semibold text-brand-text">
                          {locale === 'fa' ? b.nameFa : b.nameEn}
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                      {formatDecimalDisplay(b.available, ASSET_PRECISION[b.code])}
                    </TableCell>
                    <TableCell className="font-mono text-brand-warning tabular-nums" dir="ltr">
                      {formatDecimalDisplay(b.locked, ASSET_PRECISION[b.code])}
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                      {formatDecimalDisplay(b.total, ASSET_PRECISION[b.code])}
                    </TableCell>
                    <TableCell className="font-mono font-semibold text-brand-lime tabular-nums">
                      {formatDecimalDisplay(b.valueToman, 0)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-brand-text-muted tabular-nums" dir="ltr">
                      {b.sharePct}%
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onSelectAsset(b.code)}
                        >
                          {dict.dashboard.wallet.detailsBtn}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}

      {/* Recent Wallet Activity */}
      <section
        id="wallet-activity"
        className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-brand-text">
            {dict.dashboard.wallet.recentActivityTitle}
          </h3>
          <button
            type="button"
            onClick={() => onNavigateTab('transactions')}
            className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
          >
            {dict.dashboard.wallet.viewAllActivity}
          </button>
        </div>

        <div className="flex flex-col divide-y divide-brand-border">
          {transactions.slice(0, 4).map((tx) => (
            <div key={tx.id} className="flex items-center justify-between gap-3 py-3 text-xs">
              <div>
                <div className="font-semibold text-brand-text">
                  {locale === 'fa' ? tx.titleFa : tx.titleEn}
                </div>
                <div className="mt-0.5 font-mono text-brand-text-muted">
                  {locale === 'fa' ? tx.dateFa : tx.dateEn} • {tx.referenceCode}
                </div>
              </div>
              <div className="text-end">
                <div className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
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
      </section>
    </div>
  );
}

function DashboardAssetWalletDetailsView({
  locale,
  dict,
  balance,
  transactions,
  onBack,
  onDeposit,
  onWithdraw,
  onConvert,
}: {
  locale: Locale;
  dict: Dictionary;
  balance: Balance;
  transactions: readonly Transaction[];
  onBack: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
  onConvert: () => void;
}) {
  const BackArrow = locale === 'fa' ? ArrowRight : ArrowLeft;
  const assetTxs = transactions.filter((tx) => tx.asset.includes(balance.code));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            <BackArrow className="h-4 w-4" />
            <span>{dict.dashboard.wallet.assetDetail.backToWallet}</span>
          </Button>
          <div className="flex items-center gap-2.5">
            <span className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${balance.badgeClass}`}>
              {balance.code}
            </span>
            <h2 className="text-xl font-bold text-brand-text">
              {locale === 'fa' ? balance.nameFa : balance.nameEn} —{' '}
              {dict.dashboard.wallet.assetDetail.titleSuffix}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="lime" size="sm" onClick={onDeposit}>
            {dict.dashboard.wallet.depositBtn}
          </Button>
          <Button variant="secondary" size="sm" onClick={onWithdraw}>
            {dict.dashboard.wallet.withdrawBtn}
          </Button>
          <Button variant="outline" size="sm" onClick={onConvert}>
            {dict.dashboard.wallet.convertBtn}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-5">
          <span className="text-xs text-brand-text-muted">
            {dict.dashboard.wallet.assetDetail.totalBalance}
          </span>
          <div className="mt-2 font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
            {formatDecimalDisplay(balance.total, ASSET_PRECISION[balance.code])} {balance.code}
          </div>
        </div>
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-5">
          <span className="text-xs text-brand-text-muted">
            {dict.dashboard.wallet.assetDetail.availableBalance}
          </span>
          <div className="mt-2 font-mono text-xl font-bold text-brand-lime tabular-nums" dir="ltr">
            {formatDecimalDisplay(balance.available, ASSET_PRECISION[balance.code])} {balance.code}
          </div>
        </div>
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-5">
          <span className="text-xs text-brand-text-muted">
            {dict.dashboard.wallet.assetDetail.lockedBalance}
          </span>
          <div className="mt-2 font-mono text-xl font-bold text-brand-warning tabular-nums" dir="ltr">
            {formatDecimalDisplay(balance.locked, ASSET_PRECISION[balance.code])} {balance.code}
          </div>
        </div>
        <div className="rounded-2xl border border-brand-border bg-brand-surface p-5">
          <span className="text-xs text-brand-text-muted">
            {dict.dashboard.wallet.assetDetail.estFiatValue}
          </span>
          <div className="mt-2 font-mono text-xl font-bold text-brand-text tabular-nums">
            {formatDecimalDisplay(balance.valueToman, 0)} {dict.exchange.aside.tomanUnit}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-6">
        <h3 className="text-base font-semibold text-brand-text">
          {dict.dashboard.wallet.assetDetail.assetActivityTitle}
        </h3>
        {assetTxs.length === 0 ? (
          <p className="text-xs text-brand-text-muted">
            {dict.dashboard.wallet.assetDetail.noAssetActivity}
          </p>
        ) : (
          <div className="flex flex-col divide-y divide-brand-border">
            {assetTxs.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <div className="font-semibold text-brand-text">
                    {locale === 'fa' ? tx.titleFa : tx.titleEn}
                  </div>
                  <div className="mt-0.5 font-mono text-brand-text-muted">
                    {locale === 'fa' ? tx.dateFa : tx.dateEn} • {tx.referenceCode}
                  </div>
                </div>
                <div className="text-end">
                  <div className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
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
        )}
      </div>
    </div>
  );
}

type OpStep = 'form' | 'review' | 'result';
type OpChannel = 'fiat' | 'crypto';
type OpResultStatus = 'success' | 'pending' | 'failed' | 'cancelled';
type DepositSimStatus = 'waiting' | 'detected' | 'confirming' | 'completed' | 'failed';

export function DashboardDepositWithdrawView({
  mode,
  dict,
  wallet,
  deposits,
  withdrawals,
  addresses,
  initialChannel = 'crypto',
  initialAsset,
  onNavigateTab,
  onUpdated,
}: {
  mode: 'deposit' | 'withdraw';
  dict: Dictionary;
  wallet: Wallet;
  deposits: readonly DepositRequest[];
  withdrawals: readonly WithdrawalRequest[];
  addresses: readonly SavedAddress[];
  initialChannel?: OpChannel;
  initialAsset?: CurrencyCode;
  onNavigateTab: (tab: DashboardTab) => void;
  onUpdated: () => Promise<void>;
}) {
  const [channel, setChannel] = useState<OpChannel>(initialChannel);
  const [step, setStep] = useState<OpStep>('form');
  const [assetCode, setAssetCode] = useState<string>(
    initialAsset ?? (initialChannel === 'fiat' ? 'IRR' : 'USDT')
  );
  const [amount, setAmount] = useState<string>(initialChannel === 'fiat' ? '10000000' : '100');
  const [fiatMethod, setFiatMethod] = useState<'method1' | 'method2'>('method1');
  const [network, setNetwork] = useState<string>('NET_A');
  const [cryptoDepositSim, setCryptoDepositSim] = useState<DepositSimStatus>('waiting');
  const [copiedAddr, setCopiedAddr] = useState(false);

  const fiatAddresses = addresses.filter((a) => a.category === 'fiat');
  const cryptoAddresses = addresses.filter((a) => a.category === 'crypto');

  const [selectedFiatDest, setSelectedFiatDest] = useState<string>(
    fiatAddresses[0]?.label ?? 'Configurable Bank Destination 1 (Demo)'
  );
  const [cryptoDestAddr, setCryptoDestAddr] = useState<string>(
    cryptoAddresses[0]?.addressFull ?? 'DEMO-DEST-ADDR-92F1-PLACEHOLDER'
  );
  const [note, setNote] = useState('Demo balance credit');

  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [resultStatus, setResultStatus] = useState<OpResultStatus>('success');
  const [lastRefId, setLastRefId] = useState<string>('DEMO-OP-0001');

  const effectiveCode: CurrencyCode =
    assetCode === 'UNSUPPORTED' ? 'IRR' : (assetCode as CurrencyCode);
  const currentBalance = wallet.balances.find((b) => b.code === effectiveCode);
  const availableStr = currentBalance?.available ?? '0';

  const switchChannel = (next: OpChannel) => {
    setChannel(next);
    setStep('form');
    setValidationError(null);
    if (next === 'fiat') {
      setAssetCode('IRR');
      setAmount('10000000');
    } else {
      setAssetCode('USDT');
      setAmount('100');
      setNetwork('NET_A');
    }
  };

  const validateForm = (): string | null => {
    if (channel === 'fiat' && assetCode === 'UNSUPPORTED') {
      return dict.dashboard.depositWithdraw.unsupportedCurrencyErr;
    }
    if (channel === 'crypto' && network === 'UNSUPPORTED') {
      return dict.dashboard.depositWithdraw.unsupportedNetworkErr;
    }
    if (!isValidPositiveDecimal(amount)) {
      return dict.dashboard.depositWithdraw.invalidAmountErr;
    }
    if (mode === 'withdraw') {
      if (channel === 'fiat' && selectedFiatDest === 'INVALID') {
        return dict.dashboard.depositWithdraw.savedDestInvalidErr;
      }
      if (channel === 'crypto' && cryptoDestAddr.trim().length < 6) {
        return dict.dashboard.depositWithdraw.addressTooShortErr;
      }
      try {
        const entered = new Decimal(normalizeDecimalInput(amount));
        const avail = new Decimal(availableStr);
        if (entered.gt(avail)) {
          return dict.dashboard.depositWithdraw.insufficientBalance;
        }
      } catch {
        return dict.dashboard.depositWithdraw.invalidAmountErr;
      }
    }
    return null;
  };

  const handleProceedReview = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateForm();
    if (err) {
      setValidationError(err);
      return;
    }
    setValidationError(null);
    setStep('review');
  };

  const handleConfirmOperation = async () => {
    setSubmitting(true);
    setValidationError(null);
    const methodLabel =
      channel === 'fiat'
        ? fiatMethod === 'method1'
          ? dict.dashboard.depositWithdraw.method1Title
          : dict.dashboard.depositWithdraw.method2Title
        : network === 'NET_A'
          ? dict.dashboard.depositWithdraw.networkSampleA
          : dict.dashboard.depositWithdraw.networkSampleB;

    try {
      const endpoint =
        mode === 'deposit' ? '/api/v1/wallet/deposit' : '/api/v1/wallet/withdraw';
      const payload =
        mode === 'deposit'
          ? {
              assetCode: effectiveCode,
              amount,
              channelType: channel,
              methodOrNetwork: methodLabel,
              note,
            }
          : {
              assetCode: effectiveCode,
              amount,
              channelType: channel,
              methodOrNetwork: methodLabel,
              destinationLabel:
                channel === 'fiat' ? selectedFiatDest : cryptoDestAddr.trim(),
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as ApiResponse<{
        deposit?: DepositRequest;
        withdrawal?: WithdrawalRequest;
        wallet: Wallet;
      }>;

      if (!res.ok || !json.success) {
        setResultStatus('failed');
        setValidationError(!json.success ? json.error.message : dict.common.errors.genericTitle);
        setStep('result');
        return;
      }

      const refId =
        json.data.deposit?.id ?? json.data.withdrawal?.id ?? `DEMO-OP-${Date.now()}`;
      setLastRefId(refId);
      setResultStatus(mode === 'deposit' ? 'success' : 'pending');
      await onUpdated();
      setStep('result');
    } catch {
      setResultStatus('failed');
      setStep('result');
    } finally {
      setSubmitting(false);
    }
  };

  const opTypeLabel =
    mode === 'deposit'
      ? channel === 'fiat'
        ? dict.dashboard.depositWithdraw.review.opFiatDeposit
        : dict.dashboard.depositWithdraw.review.opCryptoDeposit
      : channel === 'fiat'
        ? dict.dashboard.depositWithdraw.review.opFiatWithdraw
        : dict.dashboard.depositWithdraw.review.opCryptoWithdraw;

  const selectedMethodOrNetworkLabel =
    channel === 'fiat'
      ? fiatMethod === 'method1'
        ? dict.dashboard.depositWithdraw.method1Title
        : dict.dashboard.depositWithdraw.method2Title
      : network === 'NET_A'
        ? dict.dashboard.depositWithdraw.networkSampleA
        : dict.dashboard.depositWithdraw.networkSampleB;

  const demoAddressPlaceholder =
    effectiveCode === 'BTC'
      ? 'DEMO-BTC-0000-BITERNO-PLACEHOLDER-3K1P'
      : effectiveCode === 'ETH'
        ? 'DEMO-ETH-0000-BITERNO-PLACEHOLDER-7M2C'
        : 'DEMO-ADDR-0000-BITERNO-PLACEHOLDER-9X4A';

  if (step === 'review') {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <div>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.depositWithdraw.review.title}
          </h2>
          <p className="mt-1 text-xs text-brand-text-muted">
            {dict.dashboard.depositWithdraw.review.subtitle}
          </p>
        </div>

        <section className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-md">
          <div className="flex items-center justify-between rounded-xl border border-brand-border bg-gradient-to-br from-brand-bg to-brand-elevated p-5">
            <div>
              <span className="text-xs text-brand-text-muted">
                {dict.dashboard.depositWithdraw.review.operationType}
              </span>
              <h3 className="mt-0.5 text-lg font-bold text-brand-text">{opTypeLabel}</h3>
            </div>
            <Badge variant="lime-outline">DEMO</Badge>
          </div>

          <div className="flex flex-col divide-y divide-brand-border text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.assetLabel}
              </span>
              <span className="font-mono font-semibold text-brand-text">{effectiveCode}</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.review.methodOrNetwork}
              </span>
              <span className="font-medium text-brand-text">{selectedMethodOrNetworkLabel}</span>
            </div>
            {mode === 'withdraw' && (
              <div className="flex items-center justify-between py-2.5">
                <span className="text-brand-text-muted">
                  {dict.dashboard.depositWithdraw.destinationLabel}
                </span>
                <span className="font-mono text-xs text-brand-text" dir="ltr">
                  {channel === 'fiat' ? selectedFiatDest : cryptoDestAddr}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.amountLabel}
              </span>
              <span className="font-mono font-bold text-brand-lime tabular-nums" dir="ltr">
                {amount} {effectiveCode}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.estFeeConfigurable}
              </span>
              <span className="text-xs text-brand-text-muted">
                {dict.dashboard.pools.previewBadge}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-brand-warning/30 bg-warning-surface p-3.5 text-xs text-brand-warning">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{dict.dashboard.depositWithdraw.review.irreversibleWarning}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="lime"
              size="lg"
              className="flex-1"
              disabled={submitting}
              onClick={handleConfirmOperation}
            >
              {mode === 'deposit'
                ? dict.dashboard.depositWithdraw.submitDeposit
                : dict.dashboard.depositWithdraw.submitWithdraw}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setStep('form')}
            >
              {dict.dashboard.depositWithdraw.review.backEditBtn}
            </Button>
          </div>
        </section>
      </div>
    );
  }

  if (step === 'result') {
    const resultTabs: readonly TabOption<OpResultStatus>[] = [
      { id: 'success', label: dict.dashboard.depositWithdraw.result.tabs.success },
      { id: 'pending', label: dict.dashboard.depositWithdraw.result.tabs.pending },
      { id: 'failed', label: dict.dashboard.depositWithdraw.result.tabs.failed },
      { id: 'cancelled', label: dict.dashboard.depositWithdraw.result.tabs.cancelled },
    ];

    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-brand-text">
              {dict.dashboard.depositWithdraw.result.title}
            </h2>
            <p className="mt-0.5 text-xs text-brand-text-muted">
              {dict.dashboard.depositWithdraw.result.subtitle}
            </p>
          </div>
          <Tabs options={resultTabs} value={resultStatus} onChange={setResultStatus} />
        </div>

        <section className="flex flex-col items-center gap-5 rounded-2xl border border-brand-border bg-brand-surface p-8 text-center shadow-md">
          {resultStatus === 'success' && (
            <>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-positive-surface text-brand-success">
                <CheckCircle2 className="h-7 w-7" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  {dict.dashboard.depositWithdraw.result.successTitle}
                </h3>
                <p className="mt-1 text-xs text-brand-text-muted">
                  {mode === 'deposit'
                    ? dict.dashboard.depositWithdraw.successDeposit
                    : dict.dashboard.depositWithdraw.result.successDesc}
                </p>
              </div>
            </>
          )}

          {resultStatus === 'pending' && (
            <>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-surface text-brand-warning">
                <Clock className="h-7 w-7" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  {dict.dashboard.depositWithdraw.result.pendingTitle}
                </h3>
                <p className="mt-1 text-xs text-brand-text-muted">
                  {mode === 'withdraw'
                    ? dict.dashboard.depositWithdraw.successWithdraw
                    : dict.dashboard.depositWithdraw.result.pendingDesc}
                </p>
              </div>
            </>
          )}

          {resultStatus === 'failed' && (
            <>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-negative-surface text-brand-danger">
                <XCircle className="h-7 w-7" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  {dict.dashboard.depositWithdraw.result.failedTitle}
                </h3>
                <p className="mt-1 text-xs text-brand-text-muted">
                  {validationError ?? dict.dashboard.depositWithdraw.result.failedDesc}
                </p>
              </div>
            </>
          )}

          {resultStatus === 'cancelled' && (
            <>
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-elevated text-brand-text-muted">
                <XCircle className="h-7 w-7" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-brand-text">
                  {dict.dashboard.depositWithdraw.result.cancelledTitle}
                </h3>
                <p className="mt-1 text-xs text-brand-text-muted">
                  {dict.dashboard.depositWithdraw.result.cancelledDesc}
                </p>
              </div>
            </>
          )}

          <div className="w-full rounded-xl border border-brand-border bg-brand-bg p-4 text-xs">
            <div className="flex items-center justify-between py-1">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.review.operationType}
              </span>
              <span className="font-semibold text-brand-text">{opTypeLabel}</span>
            </div>
            <div className="flex items-center justify-between py-1">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.amountLabel}
              </span>
              <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                {amount} {effectiveCode}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-brand-border pt-2">
              <span className="text-brand-text-muted">
                {dict.dashboard.depositWithdraw.result.refLabel}
              </span>
              <span className="font-mono text-brand-lime" dir="ltr">
                {lastRefId}
              </span>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-center gap-3">
            <Button
              type="button"
              variant="lime"
              onClick={() => onNavigateTab('wallet')}
            >
              {dict.dashboard.depositWithdraw.result.viewWalletBtn}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => onNavigateTab('transactions')}
            >
              {dict.dashboard.depositWithdraw.result.viewHistoryBtn}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setValidationError(null);
                setStep('form');
              }}
            >
              {dict.dashboard.depositWithdraw.result.tryAgainBtn}
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Header + Fiat / Crypto Sub-Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">
            {mode === 'deposit'
              ? dict.dashboard.depositWithdraw.depositTitle
              : dict.dashboard.depositWithdraw.withdrawTitle}
          </h2>
          <p className="mt-1 text-xs text-brand-text-muted">
            {mode === 'deposit'
              ? dict.dashboard.depositWithdraw.depositDesc
              : dict.dashboard.depositWithdraw.withdrawDesc}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-brand-surface p-1">
          <button
            type="button"
            onClick={() => switchChannel('fiat')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              channel === 'fiat'
                ? 'bg-brand-lime text-brand-on-lime'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {mode === 'deposit'
              ? dict.dashboard.depositWithdraw.fiatDepositTab
              : dict.dashboard.depositWithdraw.fiatWithdrawTab}
          </button>
          <button
            type="button"
            onClick={() => switchChannel('crypto')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              channel === 'crypto'
                ? 'bg-brand-lime text-brand-on-lime'
                : 'text-brand-text-muted hover:text-brand-text'
            }`}
          >
            {mode === 'deposit'
              ? dict.dashboard.depositWithdraw.cryptoDepositTab
              : dict.dashboard.depositWithdraw.cryptoWithdrawTab}
          </button>
        </div>
      </div>

      <DemoNoticeBanner text={dict.common.footer.disclaimer} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <form
          onSubmit={handleProceedReview}
          className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-7"
        >
          {validationError && (
            <div
              role="alert"
              className="rounded-lg border border-brand-danger/40 bg-negative-surface px-4 py-2.5 text-xs text-brand-danger"
            >
              {validationError}
            </div>
          )}

          {/* Asset / Currency Select */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="op-asset-select" className="text-xs font-medium text-brand-text">
                  {channel === 'fiat'
                    ? dict.dashboard.depositWithdraw.fiatCurrencyLabel
                    : dict.dashboard.depositWithdraw.assetLabel}
                </label>
                {mode === 'withdraw' && currentBalance && (
                  <span className="font-mono text-[11px] text-brand-lime tabular-nums" dir="ltr">
                    {formatDecimalDisplay(
                      currentBalance.available,
                      ASSET_PRECISION[currentBalance.code]
                    )}{' '}
                    {currentBalance.code}
                  </span>
                )}
              </div>
              <Select
                id="op-asset-select"
                value={assetCode}
                onChange={(e) => {
                  setAssetCode(e.target.value);
                  setValidationError(null);
                }}
              >
                {channel === 'fiat' ? (
                  <>
                    <option value="IRR">IRR — Toman (Demo)</option>
                    <option value="USD">USD — US Dollar (Demo)</option>
                    {mode === 'deposit' && (
                      <option value="UNSUPPORTED">
                        {dict.dashboard.depositWithdraw.unsupportedCurrencyOpt}
                      </option>
                    )}
                  </>
                ) : (
                  <>
                    <option value="USDT">USDT — Tether</option>
                    <option value="BTC">BTC — Bitcoin</option>
                    <option value="ETH">ETH — Ethereum</option>
                  </>
                )}
              </Select>
            </div>

            {channel === 'crypto' && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="op-network-select" className="text-xs font-medium text-brand-text">
                  {dict.dashboard.depositWithdraw.networkLabel}
                </label>
                <Select
                  id="op-network-select"
                  value={network}
                  onChange={(e) => {
                    setNetwork(e.target.value);
                    setValidationError(null);
                  }}
                >
                  <option value="NET_A">{dict.dashboard.depositWithdraw.networkSampleA}</option>
                  <option value="NET_B">{dict.dashboard.depositWithdraw.networkSampleB}</option>
                  {mode === 'withdraw' && (
                    <option value="UNSUPPORTED">
                      {dict.dashboard.depositWithdraw.unsupportedNetworkOpt}
                    </option>
                  )}
                </Select>
              </div>
            )}
          </div>

          {channel === 'crypto' && (
            <div className="flex items-start gap-2.5 rounded-xl border border-brand-warning/30 bg-warning-surface p-3.5 text-xs text-brand-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{dict.dashboard.depositWithdraw.networkWarning}</p>
            </div>
          )}

          {/* Crypto Deposit Non-functional Demo QR & Copyable Placeholder Address */}
          {mode === 'deposit' && channel === 'crypto' && (
            <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-bg p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-text">
                  {dict.dashboard.depositWithdraw.qrTitle}
                </span>
                <Badge variant="muted">
                  {network === 'NET_A'
                    ? dict.dashboard.depositWithdraw.networkSampleA
                    : dict.dashboard.depositWithdraw.networkSampleB}
                </Badge>
              </div>

              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-lg border border-brand-border bg-brand-surface p-2">
                  <svg
                    viewBox="0 0 64 64"
                    className="h-16 w-16 text-brand-text"
                    fill="currentColor"
                    aria-label={dict.dashboard.depositWithdraw.qrCaption}
                  >
                    <rect x="4" y="4" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="10" width="8" height="8" />
                    <rect x="40" y="4" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="46" y="10" width="8" height="8" />
                    <rect x="4" y="40" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="4" />
                    <rect x="10" y="46" width="8" height="8" />
                    <rect x="30" y="30" width="8" height="8" />
                    <rect x="42" y="34" width="6" height="6" />
                    <rect x="52" y="44" width="8" height="8" />
                  </svg>
                  <span className="mt-1 text-[10px] text-brand-text-muted">
                    {dict.dashboard.depositWithdraw.qrCaption}
                  </span>
                </div>

                <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
                  <span className="text-[11px] text-brand-text-muted">
                    {dict.dashboard.depositWithdraw.demoAddrLabel}
                  </span>
                  <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-border bg-brand-surface p-2.5">
                    <span className="truncate font-mono text-xs text-brand-text" dir="ltr">
                      {demoAddressPlaceholder}
                    </span>
                    <Button
                      type="button"
                      variant="lime"
                      size="sm"
                      onClick={() => {
                        if (typeof navigator !== 'undefined' && navigator.clipboard) {
                          void navigator.clipboard.writeText(demoAddressPlaceholder);
                        }
                        setCopiedAddr(true);
                        setTimeout(() => setCopiedAddr(false), 1800);
                      }}
                    >
                      {copiedAddr ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {copiedAddr
                          ? dict.dashboard.depositWithdraw.copiedAddressBtn
                          : dict.dashboard.depositWithdraw.copyAddressBtn}
                      </span>
                    </Button>
                  </div>
                  <p className="text-[11px] text-brand-text-muted">
                    {dict.dashboard.depositWithdraw.demoAddrNote}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Amount Input */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="op-amount-input" className="text-xs font-medium text-brand-text">
                {dict.dashboard.depositWithdraw.amountLabel}
              </label>
              {mode === 'withdraw' && (
                <button
                  type="button"
                  onClick={() => setAmount(availableStr)}
                  className="rounded bg-brand-soft-light px-2 py-0.5 text-[11px] font-semibold text-brand-light-text cursor-pointer"
                >
                  {dict.dashboard.depositWithdraw.maxBtn}
                </button>
              )}
            </div>
            <Input
              id="op-amount-input"
              type="text"
              inputMode="decimal"
              dir="ltr"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="font-mono tabular-nums text-start"
            />
            {mode === 'deposit' && channel === 'fiat' && (
              <div className="flex flex-wrap gap-2 pt-1">
                {['5000000', '15000000', '50000000'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAmount(preset)}
                    className="rounded-md border border-brand-border bg-brand-bg px-2.5 py-1 font-mono text-[11px] text-brand-text hover:border-brand-lime cursor-pointer"
                    dir="ltr"
                  >
                    {formatDecimalDisplay(preset, 0)}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Fiat Deposit Methods OR Withdrawal Destinations */}
          {mode === 'deposit' && channel === 'fiat' && (
            <div className="flex flex-col gap-2">
              <span className="text-xs font-medium text-brand-text">
                {dict.dashboard.depositWithdraw.methodTitle}
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {(['method1', 'method2'] as const).map((m) => (
                  <label
                    key={m}
                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                      fiatMethod === m
                        ? 'border-brand-lime bg-brand-bg'
                        : 'border-brand-border bg-brand-bg/50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="fiat-deposit-method"
                      checked={fiatMethod === m}
                      onChange={() => setFiatMethod(m)}
                      className="mt-0.5 text-brand-lime focus:ring-brand-lime"
                    />
                    <div>
                      <div className="font-semibold text-brand-text">
                        {m === 'method1'
                          ? dict.dashboard.depositWithdraw.method1Title
                          : dict.dashboard.depositWithdraw.method2Title}
                      </div>
                      <p className="mt-0.5 text-[11px] text-brand-text-muted">
                        {m === 'method1'
                          ? dict.dashboard.depositWithdraw.method1Desc
                          : dict.dashboard.depositWithdraw.method2Desc}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          )}

          {mode === 'withdraw' && channel === 'fiat' && (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="fw-dest-select" className="text-xs font-medium text-brand-text">
                  {dict.dashboard.depositWithdraw.destinationLabel}
                </label>
                <button
                  type="button"
                  onClick={() => onNavigateTab('addresses')}
                  className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                >
                  {dict.dashboard.depositWithdraw.manageDestinationsLink}
                </button>
              </div>
              <Select
                id="fw-dest-select"
                value={selectedFiatDest}
                onChange={(e) => {
                  setSelectedFiatDest(e.target.value);
                  setValidationError(null);
                }}
              >
                {fiatAddresses.map((a) => (
                  <option key={a.id} value={a.label}>
                    {a.label} ({a.addressMasked})
                  </option>
                ))}
                <option value="Configurable Bank Destination 1 (Demo)">
                  Configurable Bank Destination 1 (Demo)
                </option>
                <option value="INVALID">
                  {dict.dashboard.depositWithdraw.savedDestInvalidOpt}
                </option>
              </Select>
            </div>
          )}

          {mode === 'withdraw' && channel === 'crypto' && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cw-dest-input" className="text-xs font-medium text-brand-text">
                  {dict.dashboard.depositWithdraw.cryptoDestAddressLabel}
                </label>
                <button
                  type="button"
                  onClick={() => onNavigateTab('addresses')}
                  className="text-xs font-semibold text-brand-lime hover:underline cursor-pointer"
                >
                  {dict.dashboard.depositWithdraw.manageDestinationsLink}
                </button>
              </div>
              <Input
                id="cw-dest-input"
                type="text"
                dir="ltr"
                value={cryptoDestAddr}
                onChange={(e) => setCryptoDestAddr(e.target.value)}
                className="font-mono text-start"
              />
              {cryptoAddresses.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] text-brand-text-muted">
                    {dict.dashboard.depositWithdraw.pickSavedAddressLabel}:
                  </span>
                  {cryptoAddresses.map((addr) => (
                    <button
                      key={addr.id}
                      type="button"
                      onClick={() => setCryptoDestAddr(addr.addressFull)}
                      className="rounded border border-brand-border bg-brand-bg px-2 py-0.5 text-[11px] text-brand-text hover:border-brand-lime cursor-pointer"
                    >
                      {addr.label} ({addr.assetCode})
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {mode === 'deposit' && (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="op-note-input" className="text-xs font-medium text-brand-text">
                {dict.dashboard.depositWithdraw.noteLabel}
              </label>
              <Input
                id="op-note-input"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>
          )}

          {mode === 'withdraw' && (
            <div className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-bg p-3 text-xs text-brand-text-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-lime" />
              <span>{dict.dashboard.depositWithdraw.kycReminder}</span>
            </div>
          )}

          <Button type="submit" variant="lime" size="lg">
            {dict.dashboard.depositWithdraw.reviewContinueBtn}
          </Button>
        </form>

        {/* Aside Column: Summary / Crypto Status Simulator + Recent Requests */}
        <aside className="flex flex-col gap-5 lg:col-span-5">
          {mode === 'deposit' && channel === 'crypto' && (
            <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
              <h3 className="text-base font-semibold text-brand-text">
                {dict.dashboard.depositWithdraw.depositStatusTitle}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(['waiting', 'detected', 'confirming', 'completed', 'failed'] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setCryptoDepositSim(st)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer ${
                        cryptoDepositSim === st
                          ? 'bg-brand-lime text-brand-on-lime font-semibold'
                          : 'bg-brand-bg text-brand-text-muted hover:text-brand-text'
                      }`}
                    >
                      {dict.dashboard.depositWithdraw.depositStatuses[st].label}
                    </button>
                  )
                )}
              </div>
              <div className="flex items-start gap-3 rounded-xl border border-brand-border bg-brand-bg p-4">
                <Hourglass className="mt-0.5 h-5 w-5 shrink-0 text-brand-lime" />
                <div>
                  <div className="text-sm font-semibold text-brand-text">
                    {dict.dashboard.depositWithdraw.depositStatuses[cryptoDepositSim].label}
                  </div>
                  <p className="mt-0.5 text-xs text-brand-text-muted">
                    {dict.dashboard.depositWithdraw.depositStatuses[cryptoDepositSim].desc}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Summary Card */}
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">{opTypeLabel}</h3>
            <div className="flex flex-col gap-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">
                  {dict.dashboard.depositWithdraw.amountLabel}
                </span>
                <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                  {amount || '0'} {effectiveCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">
                  {dict.dashboard.depositWithdraw.estFeeConfigurable}
                </span>
                <span className="text-brand-text-muted">
                  {dict.dashboard.pools.previewBadge}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between border-t border-brand-border pt-2.5 text-sm font-bold">
                <span className="text-brand-text">
                  {dict.dashboard.depositWithdraw.finalReceive}
                </span>
                <span className="font-mono text-brand-lime tabular-nums" dir="ltr">
                  {amount || '0'} {effectiveCode}
                </span>
              </div>
            </div>
          </div>

          {/* Recent Requests */}
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.dashboard.depositWithdraw.recentRequests}
            </h3>
            {mode === 'deposit' ? (
              deposits.length === 0 ? (
                <p className="text-xs text-brand-text-muted">—</p>
              ) : (
                deposits.slice(0, 5).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-bg p-3 text-xs"
                  >
                    <span className="font-mono font-semibold text-brand-text" dir="ltr">
                      {d.amount} {d.assetCode}
                    </span>
                    <Badge variant="positive">Demo Recorded</Badge>
                  </div>
                ))
              )
            ) : withdrawals.length === 0 ? (
              <p className="text-xs text-brand-text-muted">—</p>
            ) : (
              withdrawals.slice(0, 5).map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between rounded-lg border border-brand-border bg-brand-bg p-3 text-xs"
                >
                  <div>
                    <div className="font-mono font-semibold text-brand-text" dir="ltr">
                      {w.amount} {w.assetCode}
                    </div>
                    <div className="text-brand-text-muted">{w.destinationLabel}</div>
                  </div>
                  <Badge variant="warning">Pending Review</Badge>
                </div>
              ))
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export { DashboardTransactionsView } from './dashboard-transactions-view';
