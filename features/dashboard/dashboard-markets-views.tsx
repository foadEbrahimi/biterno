'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Search,
  Star,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/state-views';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import { ASSET_PRECISION, formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import { AssetIcon } from '@/components/ui/asset-icon';
import { D3Sparkline } from '@/components/ui/d3-sparkline';
import type {
  AssetCategory,
  Balance,
  Currency,
  CurrencyCode,
  Locale,
} from '@/types/domain';
import type { DashboardTab } from './types';

interface DashboardMarketsProps {
  locale: Locale;
  dict: Dictionary;
  markets: readonly Currency[];
  favorites: readonly CurrencyCode[];
  balances: readonly Balance[];
  selectedAsset?: string | null;
  onSelectAsset: (code: CurrencyCode | null) => void;
  onToggleFavorite: (code: CurrencyCode) => Promise<void>;
  onStartExchange: (from: CurrencyCode, to: CurrencyCode) => void;
  onNavigateTab: (tab: DashboardTab) => void;
}

export function DashboardMarketsView({
  locale,
  dict,
  markets,
  favorites,
  balances,
  selectedAsset,
  onSelectAsset,
  onToggleFavorite,
  onStartExchange,
}: DashboardMarketsProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'favorites' | AssetCategory>('all');
  const [togglingCode, setTogglingCode] = useState<CurrencyCode | null>(null);

  const selectedCurrency = selectedAsset
    ? markets.find((c) => c.code === selectedAsset.toUpperCase())
    : undefined;

  if (selectedCurrency) {
    return (
      <DashboardAssetDetailsView
        locale={locale}
        dict={dict}
        currency={selectedCurrency}
        isFavorite={favorites.includes(selectedCurrency.code)}
        holding={balances.find((b) => b.code === selectedCurrency.code)}
        onBack={() => onSelectAsset(null)}
        onToggleFavorite={async () => {
          setTogglingCode(selectedCurrency.code);
          try {
            await onToggleFavorite(selectedCurrency.code);
          } finally {
            setTogglingCode(null);
          }
        }}
        toggling={togglingCode === selectedCurrency.code}
        onBuy={() =>
          onStartExchange(
            selectedCurrency.code === 'IRR' ? 'USDT' : 'IRR',
            selectedCurrency.code
          )
        }
        onSell={() =>
          onStartExchange(
            selectedCurrency.code,
            selectedCurrency.code === 'IRR' ? 'USDT' : 'IRR'
          )
        }
      />
    );
  }

  const categoryTabs: readonly TabOption<'all' | 'favorites' | AssetCategory>[] = [
    { id: 'all', label: dict.markets.tabs.all },
    { id: 'favorites', label: dict.dashboard.navItems.favorites },
    { id: 'fiat', label: dict.markets.tabs.fiat },
    { id: 'stablecoin', label: dict.markets.tabs.stablecoin },
    { id: 'regional', label: dict.markets.tabs.regional },
    { id: 'crypto', label: dict.markets.tabs.crypto },
  ];

  const filtered = markets.filter((c) => {
    if (category === 'favorites' && !favorites.includes(c.code)) return false;
    if (category !== 'all' && category !== 'favorites' && c.category !== category) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        c.code.toLowerCase().includes(q) ||
        c.nameFa.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.marketsSection.title}
          </h2>
          <p className="mt-1 text-xs text-brand-text-muted">
            {dict.dashboard.marketsSection.subtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="overflow-x-auto pb-1">
          <Tabs options={categoryTabs} value={category} onChange={setCategory} />
        </div>
        <div className="relative w-full sm:w-64 shrink-0">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
              locale === 'fa' ? 'right-3' : 'left-3'
            }`}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.markets.searchPlaceholder}
            aria-label={dict.markets.searchPlaceholder}
            className={`w-full rounded-lg border border-brand-border bg-brand-surface py-2 text-xs text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none ${
              locale === 'fa' ? 'pr-9 pl-3' : 'pl-9 pr-3'
            }`}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={dict.markets.emptyTitle}
          description={dict.markets.emptyDesc}
          actionLabel={dict.markets.resetFilters}
          onAction={() => {
            setCategory('all');
            setQuery('');
          }}
        />
      ) : (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Mobile Compact Asset Rows (code_66c7b6c2) */}
          <div className="divide-y divide-brand-border overflow-hidden rounded-2xl border border-brand-border bg-brand-surface md:hidden">
            {filtered.map((item, idx) => {
              const positive = !item.change24h.startsWith('-');
              const isFav = favorites.includes(item.code);
              return (
                <motion.div
                  key={item.code}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.18,
                    delay: Math.min(idx * 0.025, 0.14),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex items-center justify-between gap-2 p-3.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      disabled={togglingCode === item.code}
                      onClick={async () => {
                        setTogglingCode(item.code);
                        try {
                          await onToggleFavorite(item.code);
                        } finally {
                          setTogglingCode(null);
                        }
                      }}
                      aria-label={
                        isFav
                          ? dict.dashboard.marketsSection.removeFavoriteAria
                          : dict.dashboard.marketsSection.addFavoriteAria
                      }
                      className="rounded-md p-1 text-brand-text-muted hover:text-brand-lime cursor-pointer shrink-0"
                    >
                      <Star
                        className={`h-4 w-4 ${
                          isFav ? 'fill-brand-lime text-brand-lime' : 'text-brand-text-muted'
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectAsset(item.code)}
                      className="flex items-center gap-2.5 min-w-0 text-start cursor-pointer"
                    >
                      <AssetIcon code={item.code} size="sm" />
                      <span className="flex flex-col min-w-0">
                        <span className="truncate text-sm font-semibold text-brand-text">
                          {locale === 'fa' ? item.nameFa : item.nameEn}
                        </span>
                        <span className="font-mono text-[11px] text-brand-text-muted">
                          {item.code}
                        </span>
                      </span>
                    </button>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="font-mono text-sm font-bold text-brand-text tabular-nums" dir="ltr">
                      {formatDecimalDisplay(item.sellToman, 0)}
                    </span>
                    <span
                      dir="ltr"
                      className={`inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                        positive
                          ? 'bg-positive-surface text-brand-success'
                          : 'bg-negative-surface text-brand-danger'
                      }`}
                    >
                      {item.change24h}%
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Desktop & Tablet Table */}
          <div className="hidden overflow-hidden rounded-2xl border border-brand-border bg-brand-surface md:block">
          <Table>
            <TableHeader>
              <tr>
                <TableHead className="w-10">★</TableHead>
                <TableHead>{dict.markets.columns.asset}</TableHead>
                <TableHead>{dict.markets.columns.buy}</TableHead>
                <TableHead>{dict.markets.columns.sell}</TableHead>
                <TableHead>{dict.markets.columns.change}</TableHead>
                <TableHead>{dict.markets.columns.trend}</TableHead>
                <TableHead>{dict.markets.columns.action}</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const positive = !item.change24h.startsWith('-');
                const isFav = favorites.includes(item.code);
                return (
                  <TableRow key={item.code}>
                    <TableCell>
                      <button
                        type="button"
                        disabled={togglingCode === item.code}
                        onClick={async () => {
                          setTogglingCode(item.code);
                          try {
                            await onToggleFavorite(item.code);
                          } finally {
                            setTogglingCode(null);
                          }
                        }}
                        aria-label={
                          isFav
                            ? dict.dashboard.marketsSection.removeFavoriteAria
                            : dict.dashboard.marketsSection.addFavoriteAria
                        }
                        className="rounded-md p-1.5 text-brand-text-muted hover:text-brand-lime cursor-pointer"
                      >
                        <Star
                          className={`h-4 w-4 ${
                            isFav ? 'fill-brand-lime text-brand-lime' : 'text-brand-text-muted'
                          }`}
                        />
                      </button>
                    </TableCell>
                    <TableCell>
                      <button
                        type="button"
                        onClick={() => onSelectAsset(item.code)}
                        className="flex items-center gap-3 text-start hover:text-brand-lime cursor-pointer"
                      >
                        <AssetIcon code={item.code} size="sm" />
                        <span className="flex flex-col">
                          <span className="font-semibold text-brand-text">
                            {locale === 'fa' ? item.nameFa : item.nameEn}
                          </span>
                          <span className="font-mono text-[11px] text-brand-text-muted">
                            {item.code}
                          </span>
                        </span>
                      </button>
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-brand-text tabular-nums">
                      {formatDecimalDisplay(item.buyToman, 0)}
                    </TableCell>
                    <TableCell className="font-mono text-xs font-semibold text-brand-lime tabular-nums">
                      {formatDecimalDisplay(item.sellToman, 0)}
                    </TableCell>
                    <TableCell>
                      <span
                        dir="ltr"
                        className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-xs font-semibold tabular-nums ${
                          positive
                            ? 'bg-positive-surface text-brand-success'
                            : 'bg-negative-surface text-brand-danger'
                        }`}
                      >
                        {positive ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {item.change24h}%
                      </span>
                    </TableCell>
                    <TableCell>
                      <D3Sparkline
                        sparklinePath={item.sparkline}
                        change24h={item.change24h}
                        currencyCode={item.code}
                        width={72}
                        height={26}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant="lime"
                          onClick={() =>
                            onStartExchange(
                              item.code === 'IRR' ? 'USDT' : 'IRR',
                              item.code
                            )
                          }
                        >
                          {dict.dashboard.marketsSection.buyAction}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onSelectAsset(item.code)}
                        >
                          {dict.dashboard.marketsSection.detailsAction}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function DashboardFavoritesView({
  locale,
  dict,
  markets,
  favorites,
  onToggleFavorite,
  onSelectAsset,
  onStartExchange,
  onNavigateTab,
}: {
  locale: Locale;
  dict: Dictionary;
  markets: readonly Currency[];
  favorites: readonly CurrencyCode[];
  onToggleFavorite: (code: CurrencyCode) => Promise<void>;
  onSelectAsset: (code: CurrencyCode) => void;
  onStartExchange: (from: CurrencyCode, to: CurrencyCode) => void;
  onNavigateTab: (tab: DashboardTab) => void;
}) {
  const [previewEmpty, setPreviewEmpty] = useState(false);

  const favCurrencies = previewEmpty
    ? []
    : markets.filter((c) => favorites.includes(c.code));

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-brand-text">
            {dict.dashboard.marketsSection.favoritesTitle}
          </h2>
          <p className="mt-1 text-xs text-brand-text-muted">
            {dict.dashboard.marketsSection.favoritesSubtitle}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setPreviewEmpty((v) => !v)}
        >
          {dict.dashboard.marketsSection.previewEmptyBtn}
        </Button>
      </div>

      {favCurrencies.length === 0 ? (
        <EmptyState
          title={dict.dashboard.marketsSection.favoritesEmptyTitle}
          description={dict.dashboard.marketsSection.favoritesEmptyDesc}
          actionLabel={dict.dashboard.marketsSection.browseMarketsBtn}
          onAction={() => onNavigateTab('markets')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favCurrencies.map((item) => {
            const positive = !item.change24h.startsWith('-');
            return (
              <div
                key={item.code}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectAsset(item.code)}
                    className="flex items-center gap-3 text-start hover:text-brand-lime cursor-pointer"
                  >
                    <AssetIcon code={item.code} size="md" />
                    <div>
                      <div className="font-semibold text-brand-text">
                        {locale === 'fa' ? item.nameFa : item.nameEn}
                      </div>
                      <div className="font-mono text-xs text-brand-text-muted">{item.code}</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => void onToggleFavorite(item.code)}
                    aria-label={dict.dashboard.marketsSection.removeFavoriteAria}
                    className="rounded-md p-1 text-brand-lime hover:bg-brand-elevated cursor-pointer"
                  >
                    <Star className="h-4 w-4 fill-brand-lime" />
                  </button>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <div>
                    <div className="font-mono text-lg font-bold text-brand-text tabular-nums">
                      {formatDecimalDisplay(item.sellToman, 0)}{' '}
                      <span className="font-sans text-xs font-normal text-brand-text-muted">
                        {dict.exchange.aside.tomanUnit}
                      </span>
                    </div>
                    <Badge variant={positive ? 'positive' : 'negative'} className="mt-1">
                      <span dir="ltr">{item.change24h}%</span>
                    </Badge>
                  </div>
                  <D3Sparkline
                    sparklinePath={item.sparkline}
                    change24h={item.change24h}
                    currencyCode={item.code}
                    width={80}
                    height={30}
                  />
                </div>

                <div className="flex items-center gap-2 border-t border-brand-border pt-3">
                  <Button
                    size="sm"
                    variant="lime"
                    className="flex-1"
                    onClick={() =>
                      onStartExchange(item.code === 'IRR' ? 'USDT' : 'IRR', item.code)
                    }
                  >
                    {dict.dashboard.marketsSection.buyAction}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => onSelectAsset(item.code)}
                  >
                    {dict.dashboard.marketsSection.detailsAction}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

type AssetChartTf = '1D' | '1W' | '1M' | '3M' | '1Y';

function DashboardAssetDetailsView({
  locale,
  dict,
  currency,
  isFavorite,
  holding,
  onBack,
  onToggleFavorite,
  toggling,
  onBuy,
  onSell,
}: {
  locale: Locale;
  dict: Dictionary;
  currency: Currency;
  isFavorite: boolean;
  holding?: Balance;
  onBack: () => void;
  onToggleFavorite: () => Promise<void>;
  toggling: boolean;
  onBuy: () => void;
  onSell: () => void;
}) {
  const [tf, setTf] = useState<AssetChartTf>('1W');
  const BackArrow = locale === 'fa' ? ArrowRight : ArrowLeft;
  const positive = !currency.change24h.startsWith('-');

  const mappedSeries =
    tf === '1D'
      ? currency.chartSeries['24H']
      : tf === '1W'
        ? currency.chartSeries['7D']
        : currency.chartSeries['1M'];

  const tfOptions: readonly TabOption<AssetChartTf>[] = [
    { id: '1D', label: dict.dashboard.marketsSection.timeframes['1D'] },
    { id: '1W', label: dict.dashboard.marketsSection.timeframes['1W'] },
    { id: '1M', label: dict.dashboard.marketsSection.timeframes['1M'] },
    { id: '3M', label: dict.dashboard.marketsSection.timeframes['3M'] },
    { id: '1Y', label: dict.dashboard.marketsSection.timeframes['1Y'] },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button type="button" variant="outline" size="sm" onClick={onBack}>
            <BackArrow className="h-4 w-4" />
            <span>{dict.dashboard.marketsSection.backToMarkets}</span>
          </Button>
          <div className="flex items-center gap-3">
            <AssetIcon code={currency.code} size="md" />
            <div>
              <h2 className="text-xl font-bold text-brand-text">
                {locale === 'fa' ? currency.nameFa : currency.nameEn} ({currency.code})
              </h2>
              <span className="text-xs text-brand-text-muted">
                {dict.markets.tabs[currency.category]}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={toggling}
            onClick={() => void onToggleFavorite()}
          >
            <Star
              className={`h-4 w-4 ${isFavorite ? 'fill-brand-lime text-brand-lime' : ''}`}
            />
            <span>
              {isFavorite
                ? dict.dashboard.marketsSection.removeFavoriteAria
                : dict.dashboard.marketsSection.addFavoriteAria}
            </span>
          </Button>
          <Button type="button" variant="lime" size="sm" onClick={onBuy}>
            {dict.dashboard.marketsSection.buyAction}
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={onSell}>
            {dict.dashboard.marketsSection.sellAction}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-5 rounded-2xl border border-brand-border bg-brand-surface p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="font-mono text-2xl font-bold text-brand-text tabular-nums">
                {formatDecimalDisplay(currency.sellToman, 0)}{' '}
                <span className="font-sans text-xs font-normal text-brand-text-muted">
                  {dict.exchange.aside.tomanUnit}
                </span>
              </div>
              <Badge variant={positive ? 'positive' : 'negative'} className="mt-1">
                <span dir="ltr">{currency.change24h}% (24h)</span>
              </Badge>
            </div>
            <Tabs options={tfOptions} value={tf} onChange={setTf} />
          </div>

          <motion.div
            key={tf}
            initial={{ opacity: 0.35, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-xl border border-brand-border bg-brand-bg p-4"
          >
            <svg viewBox="0 0 720 240" className="h-56 w-full" role="img" aria-label={currency.code}>
              <defs>
                <linearGradient id={`asset-grad-${currency.code}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={positive ? '#B8E45A' : '#F06D67'} stopOpacity="0.28" />
                  <stop offset="100%" stopColor={positive ? '#B8E45A' : '#F06D67'} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={mappedSeries.area} fill={`url(#asset-grad-${currency.code})`} />
              <path
                d={mappedSeries.path}
                fill="none"
                stroke={positive ? '#B8E45A' : '#F06D67'}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>
        </div>

        <div className="flex flex-col gap-5 lg:col-span-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.dashboard.marketsSection.myHoldingTitle}
            </h3>
            {holding ? (
              <div className="flex flex-col gap-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-brand-text-muted">
                    {dict.dashboard.wallet.colAvailable}
                  </span>
                  <span className="font-mono font-bold text-brand-text tabular-nums" dir="ltr">
                    {formatDecimalDisplay(holding.available, ASSET_PRECISION[holding.code])}{' '}
                    {holding.code}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-brand-text-muted">{dict.dashboard.wallet.colLocked}</span>
                  <span className="font-mono text-brand-warning tabular-nums" dir="ltr">
                    {formatDecimalDisplay(holding.locked, ASSET_PRECISION[holding.code])}{' '}
                    {holding.code}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-brand-border pt-2">
                  <span className="text-brand-text-muted">{dict.dashboard.wallet.colValue}</span>
                  <span className="font-mono font-semibold text-brand-lime tabular-nums">
                    {formatDecimalDisplay(holding.valueToman, 0)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-brand-text-muted">
                {dict.dashboard.marketsSection.noHoldingDesc}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 rounded-2xl border border-brand-border bg-brand-surface p-6">
            <h3 className="text-base font-semibold text-brand-text">
              {dict.dashboard.marketsSection.assetInfoTitle}
            </h3>
            <p className="text-xs leading-6 text-brand-text-muted">
              {locale === 'fa' ? currency.aboutFa : currency.aboutEn}
            </p>
            <div className="flex flex-col gap-2 border-t border-brand-border pt-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">
                  {dict.dashboard.marketsSection.precisionLabel}
                </span>
                <span className="font-mono text-brand-text">{currency.precision}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-brand-text-muted">
                  {dict.dashboard.marketsSection.minTradeLabel}
                </span>
                <span className="font-mono text-brand-text" dir="ltr">
                  {currency.minAmount} {currency.code}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
