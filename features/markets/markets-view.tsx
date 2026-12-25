'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { AssetIcon } from '@/components/ui/asset-icon';
import { Badge } from '@/components/ui/badge';
import { D3Sparkline } from '@/components/ui/d3-sparkline';
import { Input } from '@/components/ui/input';
import { EmptyState } from '@/components/ui/state-views';
import { Tabs, type TabOption } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type { AssetCategory, Currency, Locale } from '@/types/domain';

interface MarketsViewProps {
  locale: Locale;
  dict: Dictionary;
  initialMarkets: readonly Currency[];
}

export function MarketsView({ locale, dict, initialMarkets }: MarketsViewProps) {
  const [category, setCategory] = useState<'all' | AssetCategory>('all');
  const [query, setQuery] = useState('');

  const tabOptions: readonly TabOption<'all' | AssetCategory>[] = [
    { id: 'all', label: dict.markets.tabs.all },
    { id: 'fiat', label: dict.markets.tabs.fiat },
    { id: 'stablecoin', label: dict.markets.tabs.stablecoin },
    { id: 'regional', label: dict.markets.tabs.regional },
    { id: 'crypto', label: dict.markets.tabs.crypto },
  ];

  const filtered = useMemo(() => {
    return initialMarkets.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        return (
          item.code.toLowerCase().includes(q) ||
          item.nameFa.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q) ||
          item.regionEn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [category, initialMarkets, query]);

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Banner */}
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-brand-border bg-gradient-to-l from-brand-bg to-brand-surface p-6 sm:p-8 shadow-md">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-brand-text sm:text-3xl">
            {dict.markets.title}
          </h1>
          <p className="max-w-2xl text-sm text-brand-text-muted">{dict.markets.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex flex-col items-end">
            <span className="text-xs text-brand-text-muted">{dict.markets.topMoverLabel}</span>
            <span className="font-mono text-sm font-semibold text-brand-lime tabular-nums" dir="ltr">
              BTC +2.40%
            </span>
          </div>
          <div className="h-8 w-px bg-brand-border" />
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-lime/40 bg-brand-elevated px-3.5 py-2 font-mono text-xs text-brand-soft-light tabular-nums">
            <span className="h-2 w-2 rounded-full bg-brand-lime" aria-hidden="true" />
            <span>{dict.markets.timestampLabel}</span>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-brand-border bg-brand-surface p-4">
        <Tabs
          options={tabOptions}
          value={category}
          onChange={setCategory}
          ariaLabel={dict.markets.tabs.all}
        />

        <div className="relative w-full sm:w-80">
          <Search
            className={`pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-brand-text-muted ${
              locale === 'fa' ? 'right-3' : 'left-3'
            }`}
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={dict.markets.searchPlaceholder}
            aria-label={dict.markets.searchPlaceholder}
            className={locale === 'fa' ? 'pr-10' : 'pl-10'}
          />
        </div>
      </div>

      {/* Results with smooth tab-switch animation */}
      {filtered.length === 0 ? (
        <motion.div
          key={`empty-${category}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <EmptyState
            title={dict.markets.emptyTitle}
            description={dict.markets.emptyDesc}
            actionLabel={dict.markets.resetFilters}
            onAction={() => {
              setCategory('all');
              setQuery('');
            }}
          />
        </motion.div>
      ) : (
        <motion.div
          key={category}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Desktop & Tablet Table */}
          <div className="hidden md:block overflow-hidden rounded-xl border border-brand-border bg-brand-surface shadow-sm">
            <Table>
              <TableHeader>
                <tr>
                  <TableHead>{dict.markets.columns.asset}</TableHead>
                  <TableHead>{dict.markets.columns.buy}</TableHead>
                  <TableHead>{dict.markets.columns.sell}</TableHead>
                  <TableHead>{dict.markets.columns.trend}</TableHead>
                  <TableHead>{dict.markets.columns.change}</TableHead>
                  <TableHead>{dict.markets.columns.range}</TableHead>
                  <TableHead className="text-end">{dict.markets.columns.action}</TableHead>
                </tr>
              </TableHeader>
              <TableBody>
                {filtered.map((c, idx) => {
                  const isPos = c.change24h.startsWith('+');
                  const isNeg = c.change24h.startsWith('-');
                  return (
                    <motion.tr
                      key={`${category}-${c.code}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: Math.min(idx * 0.025, 0.15),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="border-b border-brand-border/60 transition-colors hover:bg-brand-elevated/40 last:border-b-0"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <AssetIcon code={c.code} size="md" />
                          <div>
                            <div className="text-sm font-semibold text-brand-text">
                              {locale === 'fa' ? c.nameFa : c.nameEn}
                            </div>
                            <div className="font-mono text-xs text-brand-text-muted">
                              {c.code} • {c.regionEn}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono font-semibold tabular-nums text-brand-text">
                        {formatDecimalDisplay(c.buyToman, 0)}
                      </TableCell>
                      <TableCell className="font-mono font-semibold tabular-nums text-brand-text">
                        {formatDecimalDisplay(c.sellToman, 0)}
                      </TableCell>
                      <TableCell>
                        <D3Sparkline
                          sparklinePath={c.sparkline}
                          change24h={c.change24h}
                          currencyCode={c.code}
                          width={76}
                          height={26}
                        />
                      </TableCell>
                      <TableCell>
                        <Badge variant={isPos ? 'positive' : isNeg ? 'negative' : 'muted'}>
                          <span className="font-mono tabular-nums" dir="ltr">
                            {c.change24h}%
                          </span>
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-brand-text-muted tabular-nums" dir="ltr">
                        {formatDecimalDisplay(c.low24h, 0)} – {formatDecimalDisplay(c.high24h, 0)}
                      </TableCell>
                      <TableCell className="text-end">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            href={`/${locale}/converter?from=${c.code}&to=${c.code === 'IRR' ? 'USDT' : 'IRR'}`}
                            className="text-xs font-semibold text-brand-lime hover:underline"
                          >
                            {dict.markets.convertAction}
                          </Link>
                          <Link
                            href={`/${locale}/rates/${c.code}`}
                            className="text-xs font-semibold text-brand-text-muted hover:text-brand-text"
                          >
                            {dict.markets.detailsAction}
                          </Link>
                        </div>
                      </TableCell>
                    </motion.tr>
                  );
                })}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="flex flex-col gap-3 md:hidden">
            {filtered.map((c, idx) => {
              const isPos = c.change24h.startsWith('+');
              const isNeg = c.change24h.startsWith('-');
              return (
                <motion.div
                  key={`${category}-m-${c.code}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.2,
                    delay: Math.min(idx * 0.03, 0.15),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-surface p-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <AssetIcon code={c.code} size="md" />
                      <div>
                        <div className="text-sm font-semibold text-brand-text">
                          {locale === 'fa' ? c.nameFa : c.nameEn}
                        </div>
                        <div className="font-mono text-xs text-brand-text-muted">
                          {c.code} • {c.regionEn}
                        </div>
                      </div>
                    </div>
                    <Badge variant={isPos ? 'positive' : isNeg ? 'negative' : 'muted'}>
                      <span className="font-mono tabular-nums" dir="ltr">
                        {c.change24h}%
                      </span>
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-y border-brand-border py-2.5 text-xs">
                    <div>
                      <span className="text-brand-text-muted">{dict.markets.columns.buy}</span>
                      <div className="mt-0.5 font-mono text-sm font-bold text-brand-text tabular-nums">
                        {formatDecimalDisplay(c.buyToman, 0)}
                      </div>
                    </div>
                    <div>
                      <span className="text-brand-text-muted">{dict.markets.columns.sell}</span>
                      <div className="mt-0.5 font-mono text-sm font-bold text-brand-text tabular-nums">
                        {formatDecimalDisplay(c.sellToman, 0)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <Link
                      href={`/${locale}/rates/${c.code}`}
                      className="text-xs font-semibold text-brand-text-muted hover:text-brand-text"
                    >
                      {dict.markets.detailsAction}
                    </Link>
                    <Link
                      href={`/${locale}/converter?from=${c.code}&to=${c.code === 'IRR' ? 'USDT' : 'IRR'}`}
                      className="rounded-md bg-brand-lime px-3.5 py-1.5 text-xs font-semibold text-brand-on-lime"
                    >
                      {dict.markets.convertAction}
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
