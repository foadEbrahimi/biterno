'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AssetIcon } from '@/components/ui/asset-icon';
import { Badge } from '@/components/ui/badge';
import { DemoNoticeBanner } from '@/components/ui/state-views';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import { formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type { Currency, Locale } from '@/types/domain';

interface CurrencyDetailViewProps {
  locale: Locale;
  dict: Dictionary;
  currency: Currency;
  relatedCurrencies: readonly Currency[];
}

export function CurrencyDetailView({
  locale,
  dict,
  currency,
  relatedCurrencies,
}: CurrencyDetailViewProps) {
  const [timeframe, setTimeframe] = useState<'24H' | '7D' | '1M'>('24H');

  const isPos = currency.change24h.startsWith('+');
  const isNeg = currency.change24h.startsWith('-');
  const BackArrow = locale === 'fa' ? ArrowRight : ArrowLeft;
  const ForwardArrow = locale === 'fa' ? ArrowLeft : ArrowRight;

  const series = currency.chartSeries[timeframe];
  const stroke = isNeg ? '#F06D67' : '#B8E45A';

  const tfOptions: readonly TabOption<'24H' | '7D' | '1M'>[] = [
    { id: '24H', label: dict.markets.detail.timeframes['24H'] },
    { id: '7D', label: dict.markets.detail.timeframes['7D'] },
    { id: '1M', label: dict.markets.detail.timeframes['1M'] },
  ];

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        href={`/${locale}/rates`}
        className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-brand-text-muted hover:text-brand-lime"
      >
        <BackArrow className="h-4 w-4" />
        <span>{dict.markets.detail.backToRates}</span>
      </Link>

      <DemoNoticeBanner text={dict.markets.detail.demoWarning} />

      {/* Header KPI Strip */}
      <div className="grid grid-cols-1 gap-6 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:grid-cols-12">
        <div className="flex items-center gap-4 lg:col-span-5">
          <AssetIcon code={currency.code} size="lg" />
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-brand-text">
                {locale === 'fa' ? currency.nameFa : currency.nameEn}
              </h1>
              <Badge variant="default">
                <span className="font-mono">{currency.code}</span>
              </Badge>
              <Badge variant={isPos ? 'positive' : isNeg ? 'negative' : 'muted'}>
                <span className="font-mono tabular-nums" dir="ltr">
                  {currency.change24h}%
                </span>
              </Badge>
            </div>
            <span className="font-mono text-xs text-brand-text-muted">
              {currency.regionEn} • {currency.category.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-7">
          <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
            <span className="text-xs text-brand-text-muted">
              {dict.markets.detail.currentBuy}
            </span>
            <div className="mt-1 font-mono text-base font-bold text-brand-text tabular-nums">
              {formatDecimalDisplay(currency.buyToman, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
            <span className="text-xs text-brand-text-muted">
              {dict.markets.detail.currentSell}
            </span>
            <div className="mt-1 font-mono text-base font-bold text-brand-lime tabular-nums">
              {formatDecimalDisplay(currency.sellToman, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
            <span className="text-xs text-brand-text-muted">
              {dict.markets.detail.low24h}
            </span>
            <div className="mt-1 font-mono text-base font-semibold text-brand-text tabular-nums">
              {formatDecimalDisplay(currency.low24h, 0)}
            </div>
          </div>
          <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5">
            <span className="text-xs text-brand-text-muted">
              {dict.markets.detail.high24h}
            </span>
            <div className="mt-1 font-mono text-base font-semibold text-brand-text tabular-nums">
              {formatDecimalDisplay(currency.high24h, 0)}
            </div>
          </div>
        </div>
      </div>

      {/* Main Chart & Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-semibold text-brand-text">
              {dict.markets.detail.chartTitle} ({currency.code}/IRR)
            </h2>
            <Tabs
              options={tfOptions}
              value={timeframe}
              onChange={setTimeframe}
              ariaLabel={dict.markets.detail.chartTitle}
            />
          </div>

          <motion.div
            key={timeframe}
            initial={{ opacity: 0.35, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-xl border border-brand-border bg-brand-bg p-4"
          >
            <svg
              viewBox="0 0 720 240"
              className="h-56 w-full"
              role="img"
              aria-label={`${currency.code} ${timeframe} trend`}
            >
              <defs>
                <linearGradient id="assetAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={stroke} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={stroke} stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <line x1="20" y1="60" x2="700" y2="60" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="20" y1="120" x2="700" y2="120" stroke="#343D3E" strokeDasharray="4 4" />
              <line x1="20" y1="180" x2="700" y2="180" stroke="#343D3E" strokeDasharray="4 4" />
              <path d={series.area} fill="url(#assetAreaGrad)" />
              <path
                d={series.path}
                fill="none"
                stroke={stroke}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-2 flex items-center justify-between px-2 font-mono text-[11px] text-brand-text-muted" dir="ltr">
              {series.labels.map((lbl) => (
                <span key={lbl}>{lbl}</span>
              ))}
            </div>
          </motion.div>

          <div className="border-t border-brand-border pt-4">
            <h3 className="text-sm font-semibold text-brand-text">
              {dict.markets.detail.aboutTitle}
            </h3>
            <p className="mt-2 text-sm leading-6 text-brand-text-muted">
              {locale === 'fa' ? currency.aboutFa : currency.aboutEn}
            </p>
          </div>
        </div>

        <aside className="flex flex-col gap-5 lg:col-span-4">
          <div className="flex flex-col gap-4 rounded-2xl border border-brand-lime/40 bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.markets.detail.quickConvertTitle}
            </h3>
            <p className="text-xs leading-5 text-brand-text-muted">
              {dict.markets.detail.quickConvertDesc}
            </p>
            <div className="flex items-center justify-between rounded-lg bg-brand-elevated px-3.5 py-2.5 text-xs">
              <span className="text-brand-text-muted">{dict.markets.detail.minAmount}</span>
              <span className="font-mono font-semibold text-brand-text tabular-nums">
                {currency.minAmount} {currency.code}
              </span>
            </div>
            <Link
              href={`/${locale}/converter?from=${currency.code}&to=${currency.code === 'IRR' ? 'USDT' : 'IRR'}`}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-brand-lime px-4 py-3 text-sm font-semibold text-brand-on-lime hover:brightness-105"
            >
              <span>{dict.markets.detail.quickConvertBtn}</span>
              <ForwardArrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.markets.detail.relatedTitle}
            </h3>
            <div className="flex flex-col divide-y divide-brand-border">
              {relatedCurrencies.map((rel) => (
                <Link
                  key={rel.code}
                  href={`/${locale}/rates/${rel.code}`}
                  className="flex items-center justify-between py-3 hover:text-brand-lime transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <AssetIcon code={rel.code} size="sm" />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-brand-text">
                        {locale === 'fa' ? rel.nameFa : rel.nameEn}
                      </span>
                      <span className="font-mono text-[11px] text-brand-text-muted">
                        {rel.code}
                      </span>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-brand-text-muted tabular-nums">
                    {formatDecimalDisplay(rel.buyToman, 0)}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
