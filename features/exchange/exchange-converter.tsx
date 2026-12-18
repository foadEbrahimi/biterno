'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Decimal from 'decimal.js';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DemoNoticeBanner } from '@/components/ui/state-views';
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
  Currency,
  CurrencyCode,
  ExchangeConfirmation,
  ExchangeQuote,
  Locale,
} from '@/types/domain';
import type { DashboardTab } from '@/features/dashboard/types';

interface ExchangeConverterProps {
  locale: Locale;
  dict: Dictionary;
  currencies: readonly Currency[];
  initialFrom?: CurrencyCode;
  initialTo?: CurrencyCode;
  initialAmount?: string;
  mode?: 'standalone' | 'guided';
  balances?: readonly Balance[];
  onNavigateTab?: (tab: DashboardTab) => void;
  onCompleted?: () => Promise<void>;
}

type GuidedStep = 1 | 2 | 3 | 'result';
type ResultPreviewState = 'success' | 'pending' | 'failed';

export function ExchangeConverter({
  locale,
  dict,
  currencies,
  initialFrom = 'USD',
  initialTo = 'IRR',
  initialAmount = '2500',
  mode = 'standalone',
  balances,
  onNavigateTab,
  onCompleted,
}: ExchangeConverterProps) {
  const [fromCode, setFromCode] = useState<CurrencyCode>(initialFrom);
  const [toCode, setToCode] = useState<CurrencyCode>(
    initialTo === initialFrom ? (initialFrom === 'IRR' ? 'USDT' : 'IRR') : initialTo
  );
  const [amount, setAmount] = useState<string>(initialAmount);
  const [quote, setQuote] = useState<ExchangeQuote | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number>(60);
  const [loadingQuote, setLoadingQuote] = useState<boolean>(false);
  const [confirming, setConfirming] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<ExchangeConfirmation | null>(null);
  const [step, setStep] = useState<GuidedStep>(1);
  const [ackChecked, setAckChecked] = useState<boolean>(false);
  const [ackError, setAckError] = useState<boolean>(false);
  const [resultTab, setResultTab] = useState<ResultPreviewState>('success');
  const [idempotencyKey, setIdempotencyKey] = useState<string>(() =>
    `idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  );

  const ForwardArrow = locale === 'fa' ? ArrowLeft : ArrowRight;

  const fromCurrency = currencies.find((c) => c.code === fromCode) ?? currencies[0];
  const activeBalance = balances?.find((b) => b.code === fromCode);

  const exceedsBalance = (() => {
    if (!activeBalance || !isValidPositiveDecimal(amount)) return false;
    try {
      const entered = new Decimal(normalizeDecimalInput(amount));
      const avail = new Decimal(activeBalance.available || '0');
      return entered.gt(avail);
    } catch {
      return false;
    }
  })();

  const requestQuote = useCallback(
    async (src: CurrencyCode, dst: CurrencyCode, amt: string) => {
      setErrorMsg(null);
      if (src === dst) {
        setErrorMsg(dict.exchange.validation.differentAssets);
        setQuote(null);
        return;
      }
      if (!isValidPositiveDecimal(amt)) {
        setErrorMsg(dict.exchange.validation.positiveAmount);
        setQuote(null);
        return;
      }

      setLoadingQuote(true);
      try {
        const res = await fetch('/api/v1/exchange/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fromCode: src, toCode: dst, amount: amt }),
        });
        const json = (await res.json()) as ApiResponse<{ quote: ExchangeQuote }>;
        if (!res.ok || !json.success) {
          setErrorMsg(
            !json.success ? json.error.message : dict.exchange.validation.serverError
          );
          setQuote(null);
          return;
        }
        setQuote(json.data.quote);
        setSecondsLeft(
          Math.max(0, Math.ceil((json.data.quote.expiresAt - Date.now()) / 1000))
        );
        setIdempotencyKey(`idem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);
      } catch {
        setErrorMsg(dict.exchange.validation.serverError);
      } finally {
        setLoadingQuote(false);
      }
    },
    [
      dict.exchange.validation.differentAssets,
      dict.exchange.validation.positiveAmount,
      dict.exchange.validation.serverError,
    ]
  );

  useEffect(() => {
    let active = true;
    if (fromCode === toCode || !isValidPositiveDecimal(amount)) {
      return;
    }
    fetch('/api/v1/exchange/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fromCode, toCode, amount }),
    })
      .then((res) => res.json() as Promise<ApiResponse<{ quote: ExchangeQuote }>>)
      .then((json) => {
        if (!active || !json.success) return;
        setQuote(json.data.quote);
        setSecondsLeft(
          Math.max(0, Math.ceil((json.data.quote.expiresAt - Date.now()) / 1000))
        );
      })
      .catch(() => {
        // Explicit refresh available
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromCode, toCode]);

  useEffect(() => {
    if (!quote || receipt) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((quote.expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    }, 1000);
    return () => clearInterval(timer);
  }, [quote, receipt]);

  const handleSwap = () => {
    const nextFrom = toCode;
    const nextTo = fromCode;
    setFromCode(nextFrom);
    setToCode(nextTo);
    setReceipt(null);
    setStep(1);
  };

  const handleUseMax = () => {
    if (!activeBalance) return;
    setAmount(activeBalance.available);
    setErrorMsg(null);
    void requestQuote(fromCode, toCode, activeBalance.available);
  };

  const handleSimulateExpiry = () => {
    if (!quote) return;
    setQuote({ ...quote, expiresAt: Date.now() - 1000, status: 'expired' });
    setSecondsLeft(0);
  };

  const handleConfirm = async () => {
    if (!quote) return;
    if (mode === 'guided' && !ackChecked) {
      setAckError(true);
      return;
    }
    if (secondsLeft <= 0) {
      setErrorMsg(dict.exchange.quoteExpired);
      return;
    }
    setConfirming(true);
    setErrorMsg(null);
    setAckError(false);
    try {
      const res = await fetch('/api/v1/exchange/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: quote.quoteId,
          idempotencyKey,
        }),
      });
      const json = (await res.json()) as ApiResponse<{ confirmation: ExchangeConfirmation }>;
      if (!res.ok || !json.success) {
        setErrorMsg(!json.success ? json.error.message : dict.exchange.validation.serverError);
        return;
      }
      setReceipt(json.data.confirmation);
      setResultTab('success');
      if (mode === 'guided') {
        setStep('result');
      }
      if (onCompleted) {
        await onCompleted();
      }
    } catch {
      setErrorMsg(dict.exchange.validation.serverError);
    } finally {
      setConfirming(false);
    }
  };

  const resetToNewSwap = () => {
    setReceipt(null);
    setStep(1);
    setAckChecked(false);
    setAckError(false);
    setResultTab('success');
    void requestQuote(fromCode, toCode, amount);
  };

  const popularPairs: readonly { from: CurrencyCode; to: CurrencyCode; fa: string; en: string }[] = [
    { from: 'USD', to: 'IRR', fa: 'دلار آمریکا به تومان', en: 'US Dollar to Toman' },
    { from: 'EUR', to: 'IRR', fa: 'یورو اروپا به تومان', en: 'Euro to Toman' },
    { from: 'USDT', to: 'IRR', fa: 'تتر به تومان', en: 'Tether USDT to Toman' },
    { from: 'USDT', to: 'BTC', fa: 'تتر به بیت‌کوین', en: 'Tether USDT to Bitcoin' },
  ];

  const quoteStatusVariant = loadingQuote
    ? 'muted'
    : secondsLeft <= 0
      ? 'negative'
      : 'positive';

  const quoteStatusText = loadingQuote
    ? dict.exchange.guided.quoteStates.loading
    : secondsLeft <= 0
      ? dict.exchange.guided.quoteStates.expired
      : dict.exchange.guided.quoteStates.active;

  const renderGuidedStepper = (current: 1 | 2 | 3) => (
    <nav
      aria-label="Exchange steps"
      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border-subtle bg-brand-surface px-4 py-3 text-xs"
    >
      {[
        { num: 1 as const, label: dict.exchange.guided.steps.step1 },
        { num: 2 as const, label: dict.exchange.guided.steps.step2 },
        { num: 3 as const, label: dict.exchange.guided.steps.step3 },
      ].map((s, idx) => {
        const done = current > s.num;
        const active = current === s.num;
        return (
          <React.Fragment key={s.num}>
            <div
              className={`flex items-center gap-2 font-semibold ${
                active
                  ? 'text-brand-lime'
                  : done
                    ? 'text-brand-success'
                    : 'text-brand-text-muted'
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs ${
                  active
                    ? 'bg-brand-lime text-brand-on-lime'
                    : done
                      ? 'bg-positive-surface text-brand-success'
                      : 'bg-brand-elevated text-brand-text-muted'
                }`}
              >
                {s.num}
              </span>
              <span>{s.label}</span>
            </div>
            {idx < 2 && <div className="hidden h-px flex-1 bg-brand-border sm:block" />}
          </React.Fragment>
        );
      })}
    </nav>
  );

  const renderReceiptCard = (conf: ExchangeConfirmation) => (
    <div
      data-testid="exchange-receipt"
      className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-lg"
    >
      {mode === 'guided' && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-border pb-4">
          <span className="text-sm font-semibold text-brand-text">
            {dict.exchange.guided.result.title}
          </span>
          <div
            role="tablist"
            aria-label={dict.exchange.guided.result.title}
            className="inline-flex items-center gap-1 rounded-lg border border-brand-border bg-brand-bg p-1"
          >
            {(['success', 'pending', 'failed'] as const).map((tabKey) => (
              <button
                key={tabKey}
                type="button"
                role="tab"
                aria-selected={resultTab === tabKey}
                onClick={() => setResultTab(tabKey)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  resultTab === tabKey
                    ? 'bg-brand-lime text-brand-on-lime font-semibold'
                    : 'text-brand-text-muted hover:text-brand-text'
                }`}
              >
                {dict.exchange.guided.result.stateTabs[tabKey]}
              </button>
            ))}
          </div>
        </div>
      )}

      {resultTab === 'success' && (
        <>
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-positive-surface text-brand-success">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-text">
                {dict.exchange.receipt.title}
              </h2>
              <p className="mt-1 text-xs text-brand-text-muted">
                {dict.exchange.receipt.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-xl border border-brand-border bg-brand-bg p-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-brand-text-muted">{dict.exchange.receipt.txId}</span>
              <span className="font-mono font-semibold text-brand-lime" dir="ltr">
                {conf.transactionId}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-text-muted">{dict.exchange.fromLabel}</span>
              <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                {conf.fromAmount} {conf.fromCode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-text-muted">{dict.exchange.breakdown.net}</span>
              <span className="font-mono font-bold text-brand-success tabular-nums" dir="ltr">
                {conf.netAmount} {conf.toCode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-text-muted">{dict.exchange.breakdown.fee}</span>
              <span className="font-mono text-brand-text-muted tabular-nums" dir="ltr">
                {conf.feeAmount} {conf.toCode}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-text-muted">Status</span>
              <Badge variant="positive">{dict.exchange.receipt.status}</Badge>
            </div>
          </div>
        </>
      )}

      {resultTab === 'pending' && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning-surface text-brand-warning">
            <Clock className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-bold text-brand-text">
            {dict.exchange.guided.result.pendingTitle}
          </h2>
          <p className="max-w-md text-xs text-brand-text-muted">
            {dict.exchange.guided.result.pendingDesc}
          </p>
          <span className="font-mono text-xs text-brand-warning" dir="ltr">
            {conf.transactionId}
          </span>
        </div>
      )}

      {resultTab === 'failed' && (
        <div className="flex flex-col items-center gap-3 py-4 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-negative-surface text-brand-danger">
            <XCircle className="h-7 w-7" />
          </div>
          <h2 className="text-lg font-bold text-brand-text">
            {dict.exchange.guided.result.failedTitle}
          </h2>
          <p className="max-w-md text-xs text-brand-text-muted">
            {dict.exchange.guided.result.failedDesc}
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <Button variant="lime" onClick={resetToNewSwap}>
          {resultTab === 'failed'
            ? dict.exchange.guided.result.retryBtn
            : dict.exchange.receipt.newSwap}
        </Button>

        {onNavigateTab ? (
          <>
            <Button variant="outline" onClick={() => onNavigateTab('wallet')}>
              {dict.exchange.guided.result.toWalletBtn}
            </Button>
            <Button variant="ghost" onClick={() => onNavigateTab('markets')}>
              {dict.exchange.guided.result.toMarketsBtn}
            </Button>
          </>
        ) : (
          <Link
            href={`/${locale}/dashboard?tab=transactions`}
            className="inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-elevated px-4 py-2.5 text-sm font-semibold text-brand-text hover:border-brand-lime"
          >
            <span>{dict.exchange.receipt.viewHistory}</span>
            <ForwardArrow className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div
      className={
        mode === 'guided'
          ? 'mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-6 py-1 sm:py-2 lg:grid-cols-12'
          : 'mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-12'
      }
    >
      {/* Main Converter Panel (7 cols) */}
      <div className="flex flex-col gap-5 lg:col-span-7">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-brand-text sm:text-3xl">
            {dict.exchange.title}
          </h1>
          <p className="text-sm text-brand-text-muted">{dict.exchange.subtitle}</p>
        </div>

        <DemoNoticeBanner text={dict.exchange.demoNotice} />

        {mode === 'guided' && step !== 'result' && renderGuidedStepper(step)}

        {receipt && (mode === 'standalone' || step === 'result') ? (
          renderReceiptCard(receipt)
        ) : mode === 'guided' && step === 2 && quote ? (
          /* Step 2: Trade Preview */
          <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-brand-text">
                  {dict.exchange.guided.preview.title}
                </h2>
                <p className="mt-1 text-xs text-brand-text-muted">
                  {dict.exchange.guided.preview.subtitle}
                </p>
              </div>
              <Badge variant={quoteStatusVariant}>{quoteStatusText}</Badge>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-lime/30 bg-gradient-to-br from-brand-bg to-brand-elevated p-5">
              <div>
                <span className="text-xs text-brand-text-muted">
                  {dict.exchange.guided.preview.pairLabel}
                </span>
                <div className="mt-1 font-mono text-xl font-bold text-brand-text tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.fromAmount, ASSET_PRECISION[quote.fromCode])}{' '}
                  {quote.fromCode} →{' '}
                  <span className="text-brand-lime">
                    {formatDecimalDisplay(quote.netAmount, ASSET_PRECISION[quote.toCode])}{' '}
                    {quote.toCode}
                  </span>
                </div>
              </div>
              <span className="font-mono text-xs text-brand-text-muted tabular-nums" dir="ltr">
                {dict.exchange.quoteExpiresIn} {secondsLeft} {dict.exchange.seconds}
              </span>
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl border border-brand-border bg-brand-bg p-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">{dict.exchange.breakdown.rate}</span>
                <span className="font-mono font-medium text-brand-text tabular-nums" dir="ltr">
                  1 {quote.fromCode} ≈ {quote.rate} {quote.toCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">{dict.exchange.breakdown.gross}</span>
                <span className="font-mono font-medium text-brand-text tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.grossAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">{dict.exchange.breakdown.fee}</span>
                <span className="font-mono font-medium text-brand-text tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.feeAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                </span>
              </div>
              <div className="h-px bg-brand-border" />
              <div className="flex items-center justify-between">
                <span className="font-semibold text-brand-text">
                  {dict.exchange.breakdown.net}
                </span>
                <span className="font-mono text-base font-bold text-brand-lime tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.netAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                </span>
              </div>
            </div>

            {secondsLeft <= 0 && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-brand-warning/40 bg-warning-surface px-4 py-2.5 text-xs text-brand-warning"
              >
                <span>{dict.exchange.quoteExpired}</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void requestQuote(fromCode, toCode, amount)}
                >
                  {dict.exchange.refreshQuoteBtn}
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="lime"
                size="lg"
                className="flex-1"
                disabled={secondsLeft <= 0 || loadingQuote}
                onClick={() => setStep(3)}
              >
                <span>{dict.exchange.guided.preview.continueBtn}</span>
                <ForwardArrow className="h-4 w-4" />
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => setStep(1)}>
                {dict.exchange.guided.preview.editBtn}
              </Button>
            </div>
          </div>
        ) : mode === 'guided' && step === 3 && quote ? (
          /* Step 3: Final Confirmation with Required Checkbox */
          <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 shadow-lg">
            <div>
              <h2 className="text-lg font-bold text-brand-text">
                {dict.exchange.guided.confirmation.title}
              </h2>
              <p className="mt-1 text-xs text-brand-text-muted">
                {dict.exchange.guided.confirmation.subtitle}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl border border-brand-border bg-brand-bg p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">{dict.exchange.fromLabel}</span>
                <span className="font-mono font-semibold text-brand-text tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.fromAmount, ASSET_PRECISION[quote.fromCode])} {quote.fromCode}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">{dict.exchange.breakdown.fee}</span>
                <span className="font-mono text-brand-text tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.feeAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-brand-border pt-2.5">
                <span className="font-semibold text-brand-text">
                  {dict.exchange.breakdown.net}
                </span>
                <span className="font-mono text-base font-bold text-brand-lime tabular-nums" dir="ltr">
                  {formatDecimalDisplay(quote.netAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                </span>
              </div>
            </div>

            <label
              htmlFor="confirm-ack-checkbox"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-brand-border bg-brand-bg p-4 text-xs text-brand-text"
            >
              <input
                id="confirm-ack-checkbox"
                type="checkbox"
                checked={ackChecked}
                onChange={(e) => {
                  setAckChecked(e.target.checked);
                  if (e.target.checked) setAckError(false);
                }}
                className="mt-0.5 h-4 w-4 rounded border-brand-border bg-brand-surface text-brand-lime focus:ring-brand-lime"
              />
              <span>{dict.exchange.guided.confirmation.ackLabel}</span>
            </label>

            {ackError && (
              <div
                role="alert"
                className="rounded-lg border border-brand-danger/40 bg-negative-surface px-4 py-2.5 text-xs text-brand-danger"
              >
                {dict.exchange.guided.confirmation.ackRequired}
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-brand-danger/40 bg-negative-surface px-4 py-2.5 text-xs text-brand-danger"
              >
                {errorMsg}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="lime"
                size="lg"
                className="flex-1"
                disabled={!ackChecked || confirming || secondsLeft <= 0}
                onClick={handleConfirm}
              >
                <span>{confirming ? dict.exchange.confirming : dict.exchange.confirmBtn}</span>
                <ForwardArrow className="h-4 w-4" />
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => setStep(2)}>
                {dict.exchange.guided.confirmation.backBtn}
              </Button>
            </div>
          </div>
        ) : (
          /* Step 1 (or Standalone Flow) */
          <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-7 shadow-lg">
            {/* Source */}
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label htmlFor="converter-source-amount" className="font-semibold text-brand-text">
                  {dict.exchange.fromLabel}
                </label>
                <div className="flex items-center gap-2">
                  {activeBalance ? (
                    <>
                      <span className="font-mono text-brand-text-muted tabular-nums" dir="ltr">
                        {dict.exchange.guided.availableBalanceLabel}{' '}
                        {formatDecimalDisplay(
                          activeBalance.available,
                          ASSET_PRECISION[activeBalance.code]
                        )}{' '}
                        {activeBalance.code}
                      </span>
                      <button
                        type="button"
                        onClick={handleUseMax}
                        className="rounded bg-brand-soft-light px-2 py-0.5 text-[11px] font-semibold text-brand-light-text hover:opacity-90 cursor-pointer"
                      >
                        {dict.exchange.guided.maxBtn}
                      </button>
                    </>
                  ) : (
                    <span className="font-mono text-brand-text-muted tabular-nums">
                      {dict.exchange.minLabel} {fromCurrency.minAmount} {fromCurrency.code}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-stretch gap-2.5">
                <input
                  id="converter-source-amount"
                  type="text"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  dir="ltr"
                  className="min-w-0 flex-1 rounded-lg border border-brand-border bg-brand-bg px-4 py-3 font-mono text-xl font-bold text-brand-text tabular-nums focus:border-brand-lime focus:outline-none text-start"
                />
                <select
                  aria-label={`${dict.exchange.fromLabel} currency`}
                  value={fromCode}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    if (next === toCode) setToCode(fromCode);
                    setFromCode(next);
                  }}
                  className="rounded-lg border border-brand-border bg-brand-elevated px-3.5 py-3 font-mono text-sm font-semibold text-brand-text focus:border-brand-lime focus:outline-none"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {locale === 'fa' ? c.nameFa : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Swap Row */}
            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-brand-border" />
              <button
                type="button"
                onClick={handleSwap}
                aria-label={dict.exchange.swapAria}
                className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-bg px-4 py-2 text-xs font-semibold text-brand-text hover:border-brand-lime transition-colors cursor-pointer"
              >
                <ArrowUpDown className="h-3.5 w-3.5 text-brand-lime" />
                <span className="font-mono tabular-nums" dir="ltr">
                  {quote
                    ? `1 ${quote.fromCode} ≈ ${quote.rate} ${quote.toCode}`
                    : `${fromCode} ⇄ ${toCode}`}
                </span>
              </button>
              <div className="h-px flex-1 bg-brand-border" />
            </div>

            {/* Destination */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="converter-target-amount" className="font-semibold text-brand-text">
                  {dict.exchange.toLabel}
                </label>
                <span className="font-medium text-brand-lime">
                  {dict.exchange.liveRateBadge}
                </span>
              </div>
              <div className="flex items-stretch gap-2.5">
                <input
                  id="converter-target-amount"
                  type="text"
                  readOnly
                  value={
                    quote
                      ? formatDecimalDisplay(quote.netAmount, ASSET_PRECISION[quote.toCode])
                      : '—'
                  }
                  dir="ltr"
                  className="min-w-0 flex-1 rounded-lg border border-brand-border bg-brand-bg px-4 py-3 font-mono text-xl font-bold text-brand-lime tabular-nums focus:outline-none text-start"
                />
                <select
                  aria-label={`${dict.exchange.toLabel} currency`}
                  value={toCode}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    if (next === fromCode) setFromCode(toCode);
                    setToCode(next);
                  }}
                  className="rounded-lg border border-brand-border bg-brand-elevated px-3.5 py-3 font-mono text-sm font-semibold text-brand-text focus:border-brand-lime focus:outline-none"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {locale === 'fa' ? c.nameFa : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quote Status & Refresh Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void requestQuote(fromCode, toCode, amount)}
                  disabled={loadingQuote}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingQuote ? 'animate-spin' : ''}`} />
                  <span>
                    {loadingQuote ? dict.exchange.calculating : dict.exchange.refreshQuoteBtn}
                  </span>
                </Button>
                {mode === 'guided' && quote && secondsLeft > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleSimulateExpiry}
                  >
                    {dict.exchange.guided.simulateExpiryBtn}
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Badge variant={quoteStatusVariant}>{quoteStatusText}</Badge>
                {quote && secondsLeft > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      secondsLeft <= 10 ? 'text-brand-warning' : 'text-brand-text-muted'
                    }`}
                  >
                    {dict.exchange.quoteExpiresIn} {secondsLeft} {dict.exchange.seconds}
                  </span>
                )}
              </div>
            </div>

            {exceedsBalance && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-brand-warning/40 bg-warning-surface px-4 py-2.5 text-xs text-brand-warning"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{dict.exchange.validation.insufficientBalance}</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-brand-danger/40 bg-negative-surface px-4 py-2.5 text-xs text-brand-danger"
              >
                {errorMsg}
              </div>
            )}

            {/* Breakdown */}
            {quote && (
              <div className="flex flex-col gap-2.5 rounded-xl border border-brand-border bg-brand-bg p-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-brand-text-muted">{dict.exchange.breakdown.gross}</span>
                  <span className="font-mono font-medium text-brand-text tabular-nums" dir="ltr">
                    {formatDecimalDisplay(quote.grossAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-brand-text-muted">{dict.exchange.breakdown.fee}</span>
                  <span className="font-mono font-medium text-brand-text tabular-nums" dir="ltr">
                    {formatDecimalDisplay(quote.feeAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                  </span>
                </div>
                <div className="h-px bg-brand-border" />
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-brand-text">
                    {dict.exchange.breakdown.net}
                  </span>
                  <span className="font-mono text-base font-bold text-brand-lime tabular-nums" dir="ltr">
                    {formatDecimalDisplay(quote.netAmount, ASSET_PRECISION[quote.toCode])} {quote.toCode}
                  </span>
                </div>
              </div>
            )}

            {mode === 'guided' ? (
              <Button
                type="button"
                variant="lime"
                size="lg"
                onClick={() => {
                  if (secondsLeft <= 0) {
                    setErrorMsg(dict.exchange.quoteExpired);
                    return;
                  }
                  setStep(2);
                }}
                disabled={!quote || loadingQuote || secondsLeft <= 0 || exceedsBalance}
                className="w-full"
              >
                <span>{dict.exchange.guided.reviewContinueBtn}</span>
                <ForwardArrow className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="lime"
                size="lg"
                onClick={handleConfirm}
                disabled={!quote || confirming || loadingQuote || secondsLeft <= 0}
                className="w-full"
              >
                <span>
                  {confirming ? dict.exchange.confirming : dict.exchange.confirmBtn}
                </span>
                <ForwardArrow className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Right/Aside Info Panel (5 cols) */}
      <aside className="flex flex-col gap-5 lg:col-span-5 lg:pt-12">
        <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-gradient-to-br from-brand-bg to-brand-surface p-6 shadow-md">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.exchange.aside.statusTitle}
            </h2>
            <Badge variant="lime-outline">
              <span className="h-2 w-2 rounded-full bg-brand-lime" aria-hidden="true" />
              <span>{dict.exchange.aside.statusBadge}</span>
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-brand-border pt-4">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-brand-text-muted">
                {dict.exchange.aside.buyRate} ({fromCurrency.code})
              </span>
              <span className="font-mono text-lg font-bold text-brand-text tabular-nums">
                {formatDecimalDisplay(fromCurrency.buyToman, 0)}{' '}
                <span className="font-sans text-xs font-normal text-brand-text-muted">
                  {dict.exchange.aside.tomanUnit}
                </span>
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-brand-text-muted">
                {dict.exchange.aside.sellRate} ({fromCurrency.code})
              </span>
              <span className="font-mono text-lg font-bold text-brand-lime tabular-nums">
                {formatDecimalDisplay(fromCurrency.sellToman, 0)}{' '}
                <span className="font-sans text-xs font-normal text-brand-text-muted">
                  {dict.exchange.aside.tomanUnit}
                </span>
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-brand-border pt-3 text-xs text-brand-text-muted">
            <span>{dict.exchange.aside.lastUpdate}</span>
            <span className="font-mono text-brand-text tabular-nums">
              {dict.exchange.aside.lastUpdateVal}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
          <h2 className="text-base font-semibold text-brand-text">
            {dict.exchange.aside.popularTitle}
          </h2>
          <div className="flex flex-col divide-y divide-brand-border">
            {popularPairs.map((pair) => (
              <button
                key={`${pair.from}-${pair.to}`}
                type="button"
                onClick={() => {
                  setFromCode(pair.from);
                  setToCode(pair.to);
                  setAmount(pair.from === 'USDT' && pair.to === 'BTC' ? '500' : '1000');
                  setReceipt(null);
                  setStep(1);
                }}
                className="flex items-center justify-between py-3 text-start hover:text-brand-lime transition-colors cursor-pointer"
              >
                <span className="text-sm font-medium text-brand-text">
                  {locale === 'fa' ? pair.fa : pair.en}
                </span>
                <span className="font-mono text-xs text-brand-text-muted" dir="ltr">
                  {pair.from} → {pair.to}
                </span>
              </button>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
