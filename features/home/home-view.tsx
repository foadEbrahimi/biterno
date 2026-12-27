'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpDown } from 'lucide-react';
import { AssetIcon } from '@/components/ui/asset-icon';
import { IPhoneMockup } from '@/components/ui/iphone-mockup';
import { calculateExchangeQuote, formatDecimalDisplay } from '@/lib/finance/decimal';
import type { Dictionary } from '@/messages';
import type { Currency, CurrencyCode, Locale } from '@/types/domain';

const BiternoHeroScene = dynamic(
  () => import('@/components/three/biterno-hero-scene').then((m) => m.BiternoHeroScene),
  { ssr: false }
);

interface HomeViewProps {
  locale: Locale;
  dict: Dictionary;
  currencies: readonly Currency[];
}

export function HomeView({ locale, dict, currencies }: HomeViewProps) {
  const [fromCode, setFromCode] = useState<CurrencyCode>('USDT');
  const [toCode, setToCode] = useState<CurrencyCode>('IRR');
  const [amount, setAmount] = useState('1000');

  const ArrowDir = locale === 'fa' ? ArrowLeft : ArrowRight;

  const previewQuote = useMemo(() => {
    const fromCur = currencies.find((c) => c.code === fromCode);
    const toCur = currencies.find((c) => c.code === toCode);
    if (!fromCur || !toCur || fromCode === toCode) return null;
    try {
      return calculateExchangeQuote({
        fromCode,
        toCode,
        fromAmount: amount || '0',
        fromSellToman: fromCur.sellToman,
        toBuyToman: toCur.buyToman,
      });
    } catch {
      return null;
    }
  }, [amount, currencies, fromCode, toCode]);

  const featuredMarkets = useMemo(() => {
    const codes: CurrencyCode[] = ['BTC', 'ETH', 'USDT', 'USD'];
    return codes
      .map((code) => currencies.find((c) => c.code === code))
      .filter((c): c is Currency => Boolean(c));
  }, [currencies]);

  const swapPreviewAssets = () => {
    setFromCode(toCode);
    setToCode(fromCode);
    setAmount(toCode === 'IRR' ? '68000000' : '1000');
  };

  return (
    <div className="flex flex-col">
      {/* 1. Asymmetric Dark Hero with Interactive Three.js 3D Backdrop */}
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-bg py-12 sm:py-16">
        <BiternoHeroScene alignSide={locale === 'fa' ? 'left' : 'right'} />
        {/* Measured scrim ensuring crisp WCAG contrast over 3D scene */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              locale === 'fa'
                ? 'linear-gradient(270deg, rgba(17,20,22,0.88) 0%, rgba(17,20,22,0.52) 48%, rgba(17,20,22,0.38) 100%)'
                : 'linear-gradient(90deg, rgba(17,20,22,0.88) 0%, rgba(17,20,22,0.52) 48%, rgba(17,20,22,0.38) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12">
          {/* Editorial Hero Copy (7 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="flex flex-col gap-6 lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-brand-border bg-brand-surface px-3.5 py-1.5">
              <span className="h-2 w-2 rounded-full bg-brand-lime" aria-hidden="true" />
              <span className="text-xs font-medium text-brand-text-muted">
                {dict.home.heroBadge}
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-brand-text sm:text-[44px] sm:leading-[58px]">
              {dict.home.heroTitleStart}
              <span className="text-brand-lime">{dict.home.heroTitleHighlight}</span>
            </h1>

            <p className="max-w-[540px] text-base leading-7 text-brand-text-muted">
              {dict.home.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={`/${locale}/converter`}
                className="inline-flex items-center gap-2 rounded-md bg-brand-lime px-6 py-3 text-sm font-semibold text-brand-on-lime hover:brightness-105 transition-all"
              >
                <span>{dict.home.primaryCta}</span>
                <ArrowDir className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/rates`}
                className="inline-flex items-center gap-2 rounded-md border border-brand-border bg-brand-surface px-6 py-3 text-sm font-semibold text-brand-text hover:border-brand-lime transition-colors"
              >
                <span>{dict.home.secondaryCta}</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-brand-border pt-6">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-brand-text-muted">
                  {dict.home.strip.modelLabel}
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-text">
                  {dict.home.strip.modelValue}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-brand-text-muted">
                  {dict.home.strip.coverageLabel}
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-text">
                  {dict.home.strip.coverageValue}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-brand-text-muted">
                  {dict.home.strip.statusLabel}
                </span>
                <span className="text-sm sm:text-base font-semibold text-brand-lime">
                  {dict.home.strip.statusValue}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Instant Exchange Interactive Preview Anchor (5 cols) */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05 }}
            className="lg:col-span-5"
          >
            <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-surface p-5 sm:p-6 shadow-2xl">
              <div className="flex items-center justify-between border-b border-brand-border pb-3">
                <div className="flex flex-col">
                  <h2 className="text-base font-semibold text-brand-text">
                    {dict.home.previewCard.title}
                  </h2>
                  <span className="text-xs text-brand-text-muted">
                    {dict.home.previewCard.subtitle}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-elevated p-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <label
                    htmlFor="home-preview-amount"
                    className="text-xs text-brand-text-muted"
                  >
                    {dict.home.previewCard.payLabel}
                  </label>
                  <input
                    id="home-preview-amount"
                    type="text"
                    inputMode="decimal"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    dir="ltr"
                    className="w-full bg-transparent font-mono text-2xl font-bold text-brand-text tabular-nums focus:outline-none text-start"
                  />
                </div>
                <select
                  aria-label={dict.exchange.fromLabel}
                  value={fromCode}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    if (next === toCode) setToCode(fromCode);
                    setFromCode(next);
                  }}
                  className="rounded-lg border border-brand-border bg-brand-bg px-3 py-2 font-mono text-sm font-semibold text-brand-text focus:border-brand-lime focus:outline-none"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative z-10 -my-2 flex justify-center">
                <button
                  type="button"
                  onClick={swapPreviewAssets}
                  aria-label={dict.home.previewCard.swapLabel}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border bg-brand-bg text-brand-lime hover:border-brand-lime transition-colors cursor-pointer"
                >
                  <ArrowUpDown className="h-4 w-4" />
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-brand-elevated p-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-xs text-brand-text-muted">
                    {dict.home.previewCard.receiveLabel}
                  </span>
                  <span
                    dir="ltr"
                    className="truncate font-mono text-2xl font-bold text-brand-lime tabular-nums text-start"
                  >
                    {previewQuote
                      ? formatDecimalDisplay(
                          previewQuote.netAmount,
                          toCode === 'IRR' ? 0 : toCode === 'BTC' ? 6 : 2
                        )
                      : '—'}
                  </span>
                </div>
                <select
                  aria-label={dict.exchange.toLabel}
                  value={toCode}
                  onChange={(e) => {
                    const next = e.target.value as CurrencyCode;
                    if (next === fromCode) setFromCode(toCode);
                    setToCode(next);
                  }}
                  className="rounded-lg border border-brand-border bg-brand-bg px-3 py-2 font-mono text-sm font-semibold text-brand-text focus:border-brand-lime focus:outline-none"
                >
                  {currencies.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between px-1 text-xs text-brand-text-muted">
                <span>{dict.home.previewCard.feeRowLabel}</span>
                <span className="text-brand-text">{dict.home.previewCard.feeRowValue}</span>
              </div>

              <Link
                href={`/${locale}/converter?from=${fromCode}&to=${toCode}&amount=${encodeURIComponent(amount || '1000')}`}
                className="w-full rounded-md bg-brand-lime py-3 text-center text-sm font-semibold text-brand-on-lime hover:brightness-105 transition-all"
              >
                {dict.home.previewCard.cta}
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Light Contrast Section (#F7F8F4): WCAG-Compliant Crisp White Table Card */}
      <section className="border-b border-brand-soft-light bg-brand-light-bg py-14 text-brand-light-text sm:py-16">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4 lg:sticky lg:top-24">
            <span className="font-mono text-xs font-semibold uppercase text-brand-light-muted" dir="ltr">
              {dict.home.marketSection.eyebrow}
            </span>
            <h2 className="text-2xl font-bold leading-snug text-brand-light-text sm:text-3xl">
              {dict.home.marketSection.title}
            </h2>
            <p className="text-sm leading-6 text-brand-light-muted">
              {dict.home.marketSection.description}
            </p>
            <Link
              href={`/${locale}/rates`}
              className="inline-flex items-center gap-2 self-start border-b border-brand-light-text pb-1 pt-2 text-sm font-semibold text-brand-light-text hover:opacity-75"
            >
              <span>{dict.home.marketSection.cta}</span>
              <ArrowDir className="h-4 w-4" />
            </Link>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#DCE4D5] bg-white shadow-sm lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 bg-brand-soft-light px-5 py-4">
              <span className="text-sm font-semibold text-brand-light-text">
                {dict.home.marketSection.tableTitle}
              </span>
              <span className="font-mono text-xs text-brand-light-muted">
                {dict.home.marketSection.unitLabel}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-start">
                <thead>
                  <tr className="border-b border-brand-soft-light text-xs font-medium text-brand-light-muted">
                    <th className="px-5 py-3.5 text-start">{dict.home.marketSection.colAsset}</th>
                    <th className="px-4 py-3.5 text-start">{dict.home.marketSection.colPrice}</th>
                    <th className="px-4 py-3.5 text-start">{dict.home.marketSection.colChange}</th>
                    <th className="px-5 py-3.5 text-end">{dict.home.marketSection.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-soft-light">
                  {featuredMarkets.map((item) => {
                    const isPositive = item.change24h.startsWith('+');
                    const isNegative = item.change24h.startsWith('-');
                    return (
                      <tr key={item.code} className="hover:bg-brand-light-bg/70 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3 text-sm font-semibold text-brand-light-text">
                            <AssetIcon code={item.code} size="sm" surface="light" />
                            <div className="flex items-center gap-2">
                              <span>{locale === 'fa' ? item.nameFa : item.nameEn}</span>
                              <span className="font-mono text-xs font-normal text-brand-light-muted">
                                {item.code}
                                {item.category === 'fiat'
                                  ? ` (${dict.home.marketSection.fiatSuffix})`
                                  : ''}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 font-mono text-sm font-semibold text-brand-light-text tabular-nums">
                          {formatDecimalDisplay(item.buyToman, 0)}
                        </td>
                        <td
                          className={`px-4 py-4 font-mono text-xs font-semibold tabular-nums ${
                            isPositive
                              ? 'text-[#1E8250]'
                              : isNegative
                                ? 'text-[#C23B35]'
                                : 'text-brand-light-muted'
                          }`}
                          dir="ltr"
                        >
                          {item.change24h}%
                        </td>
                        <td className="px-5 py-4 text-end">
                          <Link
                            href={`/${locale}/rates/${item.code}`}
                            className="text-xs font-semibold text-brand-light-text underline hover:opacity-75"
                          >
                            {dict.home.marketSection.detailsLink}
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 3. App Download Promotion */}
      <section className="bg-brand-bg py-14 sm:py-16">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-brand-border bg-brand-surface p-6 sm:p-10 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-7">
              <span className="font-mono text-xs font-semibold text-brand-lime" dir="ltr">
                {dict.home.appPromo.eyebrow}
              </span>
              <h2 className="text-2xl font-bold text-brand-text sm:text-3xl">
                {dict.home.appPromo.title}
              </h2>
              <p className="max-w-prose text-sm leading-6 text-brand-text-muted">
                {dict.home.appPromo.desc}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/${locale}/download`}
                  className="rounded-md bg-brand-lime px-6 py-3 text-sm font-semibold text-brand-on-lime hover:brightness-105"
                >
                  {dict.home.appPromo.downloadBtn}
                </Link>
                <Link
                  href={`/${locale}/login`}
                  className="rounded-md border border-brand-border bg-brand-bg px-6 py-3 text-sm font-semibold text-brand-text hover:border-brand-lime"
                >
                  {dict.home.appPromo.dashboardBtn}
                </Link>
              </div>
            </div>

            <div className="flex justify-center py-4 lg:col-span-5">
              <IPhoneMockup
                locale={locale}
                brandLabel={dict.common.brandName}
                balanceLabel={dict.home.appPromo.phoneAssetLabel}
                balanceValue={dict.home.appPromo.phoneAssetValue}
                quickConvertLabel={dict.home.appPromo.phoneCta}
                quickMarketsLabel={locale === 'fa' ? 'بازارها' : 'Markets'}
                finish="natural-titanium"
                showModelBadge
                compact
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
