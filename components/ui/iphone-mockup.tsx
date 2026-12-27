'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import {
  ArrowUpDown,
  BarChart3,
  Home,
  ShieldCheck,
  TrendingUp,
  Wallet,
  Wifi,
} from 'lucide-react';
import { BiternoSymbol } from '@/components/layout/biterno-logo';
import { AssetIcon } from '@/components/ui/asset-icon';
import type { CurrencyCode, Locale } from '@/types/domain';

export type IPhoneFinish = 'natural-titanium' | 'black-titanium' | 'deep-purple';
export type IPhoneScreenTab = 'overview' | 'markets' | 'swap';

interface IPhoneMockupProps {
  locale: Locale;
  brandLabel: string;
  balanceLabel: string;
  balanceValue: string;
  changeLabel?: string;
  quickConvertLabel: string;
  quickMarketsLabel: string;
  walletLabel?: string;
  finish?: IPhoneFinish;
  defaultTab?: IPhoneScreenTab;
  interactive?: boolean;
  showModelBadge?: boolean;
  compact?: boolean;
}

const FINISH_STYLES: Record<
  IPhoneFinish,
  {
    outerFrame: string;
    buttonTint: string;
    rimGlow: string;
    labelEn: string;
    labelFa: string;
    modelName: string;
  }
> = {
  'natural-titanium': {
    outerFrame:
      'linear-gradient(145deg, #D5D0C6 0%, #8F8A80 28%, #5F5B54 55%, #B8B2A7 82%, #747069 100%)',
    buttonTint: 'linear-gradient(90deg, #7B766E, #B7B1A6, #656159)',
    rimGlow: 'rgba(232, 226, 215, 0.45)',
    labelEn: 'Natural Titanium',
    labelFa: 'تیتانیوم طبیعی',
    modelName: 'iPhone 15 Pro',
  },
  'black-titanium': {
    outerFrame:
      'linear-gradient(145deg, #4B4F54 0%, #1F2326 30%, #111417 55%, #3B4045 84%, #1A1D20 100%)',
    buttonTint: 'linear-gradient(90deg, #1E2226, #4C5258, #14171A)',
    rimGlow: 'rgba(184, 228, 90, 0.16)',
    labelEn: 'Black Titanium',
    labelFa: 'تیتانیوم مشکی',
    modelName: 'iPhone 15 Pro',
  },
  'deep-purple': {
    outerFrame:
      'linear-gradient(145deg, #786A8C 0%, #443855 30%, #241D2F 55%, #67587A 84%, #31273E 100%)',
    buttonTint: 'linear-gradient(90deg, #2D2539, #6E6082, #221B2B)',
    rimGlow: 'rgba(167, 139, 250, 0.25)',
    labelEn: 'Deep Purple',
    labelFa: 'بنفش تیره',
    modelName: 'iPhone 14 Pro',
  },
};

const SAMPLE_ASSETS: ReadonlyArray<{
  code: CurrencyCode;
  nameFa: string;
  nameEn: string;
  priceFa: string;
  priceEn: string;
  change: string;
  positive: boolean;
}> = [
  {
    code: 'BTC',
    nameFa: 'بیت‌کوین',
    nameEn: 'Bitcoin',
    priceFa: '5,820,000,000',
    priceEn: '5.82B IRR',
    change: '+2.4%',
    positive: true,
  },
  {
    code: 'ETH',
    nameFa: 'اتریوم',
    nameEn: 'Ethereum',
    priceFa: '218,500,000',
    priceEn: '218.5M IRR',
    change: '+1.8%',
    positive: true,
  },
  {
    code: 'USDT',
    nameFa: 'تتر',
    nameEn: 'Tether',
    priceFa: '68,450',
    priceEn: '68,450 IRR',
    change: '+0.3%',
    positive: true,
  },
  {
    code: 'USD',
    nameFa: 'دلار آمریکا',
    nameEn: 'US Dollar',
    priceFa: '67,900',
    priceEn: '67,900 IRR',
    change: '-0.2%',
    positive: false,
  },
];

export function IPhoneMockup({
  locale,
  brandLabel,
  balanceLabel,
  balanceValue,
  changeLabel = '+2.4%',
  quickConvertLabel,
  quickMarketsLabel,
  walletLabel,
  finish = 'natural-titanium',
  defaultTab = 'overview',
  interactive = true,
  showModelBadge = false,
  compact = false,
}: IPhoneMockupProps) {
  const [activeTab, setActiveTab] = useState<IPhoneScreenTab>(defaultTab);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; glareX: number; glareY: number }>({
    rx: 0,
    ry: 0,
    glareX: 30,
    glareY: 18,
  });

  const style = FINISH_STYLES[finish];
  const isFa = locale === 'fa';

  const frameDimensions = useMemo(
    () => (compact ? 'w-[268px] sm:w-[286px]' : 'w-[292px] sm:w-[316px]'),
    [compact]
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - ny) * 8,
      ry: (nx - 0.5) * 10,
      glareX: Math.round(nx * 100),
      glareY: Math.round(ny * 100),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, glareX: 30, glareY: 18 });
  };

  return (
    <div
      className="relative flex flex-col items-center select-none"
      style={{ perspective: '1200px' }}
    >
      {/* Grounded Studio Contact Shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 left-1/2 h-10 w-[82%] -translate-x-1/2 rounded-full blur-2xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,0,0,0.8) 0%, rgba(184,228,90,0.12) 48%, transparent 78%)',
        }}
      />

      {/* Ambient Subtle Halo behind Phone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[380px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px] opacity-40"
        style={{
          background:
            finish === 'deep-purple'
              ? 'radial-gradient(circle, rgba(139,92,246,0.28) 0%, transparent 70%)'
              : 'radial-gradient(circle, rgba(184,228,90,0.22) 0%, transparent 70%)',
        }}
      />

      {/* Tiltable iPhone Hardware Assembly */}
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        animate={{
          rotateX: tilt.rx,
          rotateY: tilt.ry,
        }}
        transition={{ type: 'spring', stiffness: 180, damping: 22, mass: 0.6 }}
        className={`relative ${frameDimensions}`}
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Left Side Hardware Buttons: Action + Volume Up + Volume Down */}
        <span
          aria-hidden="true"
          className="absolute -left-[3.5px] top-[98px] h-[22px] w-[3.5px] rounded-l-sm"
          style={{ background: style.buttonTint }}
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3.5px] top-[142px] h-[44px] w-[3.5px] rounded-l-sm"
          style={{ background: style.buttonTint }}
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3.5px] top-[198px] h-[44px] w-[3.5px] rounded-l-sm"
          style={{ background: style.buttonTint }}
        />

        {/* Right Side Hardware Button: Power / Side */}
        <span
          aria-hidden="true"
          className="absolute -right-[3.5px] top-[168px] h-[68px] w-[3.5px] rounded-r-sm"
          style={{ background: style.buttonTint }}
        />

        {/* Outer Brushed Titanium / Stainless Chassis */}
        <div
          className="relative rounded-[50px] p-[4.5px] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.85)]"
          style={{
            background: style.outerFrame,
            boxShadow: `0 30px 70px -15px rgba(0,0,0,0.85), inset 0 1px 1px ${style.rimGlow}`,
          }}
        >
          {/* Antenna Band Breaks */}
          <span aria-hidden="true" className="absolute left-0 top-[68px] h-[3px] w-[4px] bg-[#16181A]/60" />
          <span aria-hidden="true" className="absolute right-0 top-[68px] h-[3px] w-[4px] bg-[#16181A]/60" />
          <span aria-hidden="true" className="absolute left-0 bottom-[68px] h-[3px] w-[4px] bg-[#16181A]/60" />
          <span aria-hidden="true" className="absolute right-0 bottom-[68px] h-[3px] w-[4px] bg-[#16181A]/60" />

          {/* Inner Black Anodized Glass Bezel */}
          <div className="relative overflow-hidden rounded-[45.5px] bg-[#050607] p-[9px] ring-1 ring-white/10">
            {/* Subtle Speaker Slit above Dynamic Island */}
            <span
              aria-hidden="true"
              className="absolute top-[5px] left-1/2 h-[3px] w-14 -translate-x-1/2 rounded-full bg-[#1C1F22]"
            />

            {/* OLED Display Container */}
            <div
              className={`relative flex flex-col justify-between overflow-hidden rounded-[37px] bg-[#0F1214] text-brand-text ${
                compact ? 'h-[536px]' : 'h-[584px]'
              }`}
            >
              {/* Moving Diagonal OLED Glass Reflection */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
                style={{
                  background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.09) 0%, transparent 52%), linear-gradient(125deg, rgba(255,255,255,0.06) 0%, transparent 28%, transparent 72%, rgba(255,255,255,0.025) 100%)`,
                }}
              />

              {/* Top iOS Status Bar + Dynamic Island (always LTR like real iOS hardware) */}
              <div
                dir="ltr"
                className="relative z-20 flex items-center justify-between px-5 pt-3 pb-1.5 text-[11px] font-semibold text-white"
              >
                <span className="font-mono tracking-tight tabular-nums pl-1">9:41</span>

                {/* Dynamic Island */}
                <div className="relative flex h-[24px] w-[88px] items-center justify-end rounded-full bg-[#000000] px-2 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">
                  {/* Front TrueDepth Camera Sapphire Lens */}
                  <span
                    aria-hidden="true"
                    className="flex h-[11px] w-[11px] items-center justify-center rounded-full bg-[#0D1321] ring-1 ring-white/10"
                  >
                    <span className="h-[4px] w-[4px] rounded-full bg-[#2B5288]" />
                  </span>
                </div>

                {/* Signal, Wi-Fi, Battery */}
                <div className="flex items-center gap-1 pr-0.5 text-white">
                  <svg width="13" height="10" viewBox="0 0 13 10" fill="none" aria-hidden="true">
                    <rect x="0.5" y="6" width="2" height="3.5" rx="0.6" fill="currentColor" />
                    <rect x="3.8" y="4.2" width="2" height="5.3" rx="0.6" fill="currentColor" />
                    <rect x="7.1" y="2.2" width="2" height="7.3" rx="0.6" fill="currentColor" />
                    <rect x="10.4" y="0.5" width="2" height="9" rx="0.6" fill="currentColor" />
                  </svg>
                  <Wifi className="h-3 w-3 stroke-[2.4]" />
                  <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden="true">
                    <rect
                      x="0.7"
                      y="1"
                      width="15.8"
                      height="8"
                      rx="2"
                      stroke="currentColor"
                      strokeOpacity="0.65"
                      strokeWidth="1.2"
                    />
                    <rect x="2.4" y="2.7" width="12.4" height="4.6" rx="1" fill="#B8E45A" />
                    <path d="M18 3.6v2.8c.7-.2 1.2-.8 1.2-1.4s-.5-1.2-1.2-1.4z" fill="currentColor" fillOpacity="0.6" />
                  </svg>
                </div>
              </div>

              {/* Biterno App Header inside iPhone */}
              <div className="relative z-10 flex items-center justify-between px-4 pt-2 pb-2">
                <div className="flex items-center gap-2">
                  <BiternoSymbol variant="favicon" size={24} />
                  <span className="text-[13px] font-bold text-brand-text">{brandLabel}</span>
                </div>
              </div>

              {/* Live Screen Body */}
              <div className="relative z-10 flex flex-1 flex-col gap-2.5 overflow-hidden px-3.5 pb-2">
                {activeTab === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-1 flex-col gap-2.5"
                  >
                    {/* Portfolio Hero Card */}
                    <div className="rounded-2xl border border-brand-border/70 bg-gradient-to-br from-[#1C2326] to-[#14191B] p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-brand-text-muted">{balanceLabel}</span>
                        <span
                          dir="ltr"
                          className="font-mono text-[10px] font-semibold text-brand-success tabular-nums"
                        >
                          {changeLabel}
                        </span>
                      </div>
                      <div
                        dir="ltr"
                        className="mt-1 font-mono text-[18px] font-bold tracking-tight text-white tabular-nums text-start"
                      >
                        {balanceValue}
                      </div>

                      {/* Mini Equity Curve SVG */}
                      <svg
                        viewBox="0 0 240 48"
                        className="mt-2 h-11 w-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="iphone-equity-grad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#B8E45A" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="#B8E45A" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 38 C28 36, 42 26, 68 28 C92 30, 110 18, 136 20 C162 22, 182 10, 210 12 C224 13, 234 7, 240 5 L240 48 L0 48 Z"
                          fill="url(#iphone-equity-grad)"
                        />
                        <path
                          d="M0 38 C28 36, 42 26, 68 28 C92 30, 110 18, 136 20 C162 22, 182 10, 210 12 C224 13, 234 7, 240 5"
                          fill="none"
                          stroke="#B8E45A"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                        <circle cx="240" cy="5" r="2.6" fill="#B8E45A" />
                      </svg>
                    </div>

                    {/* Quick Action Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/${locale}/converter`}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-brand-lime py-2 text-[11px] font-bold text-brand-on-lime transition-transform hover:brightness-105 whitespace-nowrap"
                      >
                        <ArrowUpDown className="h-3.5 w-3.5" />
                        <span>{quickConvertLabel}</span>
                      </Link>
                      <Link
                        href={`/${locale}/rates`}
                        className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-border bg-brand-surface py-2 text-[11px] font-semibold text-brand-text transition-colors hover:border-brand-lime whitespace-nowrap"
                      >
                        <BarChart3 className="h-3.5 w-3.5 text-brand-lime" />
                        <span>{quickMarketsLabel}</span>
                      </Link>
                    </div>

                    {/* Watchlist Live Assets */}
                    <div className="flex flex-1 flex-col rounded-2xl border border-brand-border/60 bg-[#151A1C] px-3 py-2.5">
                      <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-brand-text-muted">
                        <span>{isFa ? 'نرخ‌های منتخب' : 'Watchlist'}</span>
                        <span>{isFa ? '۲۴ ساعت' : '24h'}</span>
                      </div>
                      <div className="flex flex-col divide-y divide-brand-border/40">
                        {SAMPLE_ASSETS.slice(0, compact ? 3 : 4).map((asset) => (
                          <div
                            key={asset.code}
                            className="flex items-center justify-between py-2"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <AssetIcon code={asset.code} size="sm" />
                              <div className="flex flex-col leading-tight min-w-0">
                                <span className="truncate text-[11px] font-semibold text-brand-text">
                                  {isFa ? asset.nameFa : asset.nameEn}
                                </span>
                                <span className="font-mono text-[9.5px] text-brand-text-muted">
                                  {asset.code}
                                </span>
                              </div>
                            </div>
                            <div className="flex flex-col items-end leading-tight shrink-0">
                              <span
                                dir="ltr"
                                className="font-mono text-[10.5px] font-semibold text-white tabular-nums"
                              >
                                {isFa ? asset.priceFa : asset.priceEn}
                              </span>
                              <span
                                dir="ltr"
                                className={`font-mono text-[9.5px] font-semibold tabular-nums ${
                                  asset.positive ? 'text-brand-success' : 'text-brand-danger'
                                }`}
                              >
                                {asset.change}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'markets' && (
                  <motion.div
                    key="markets"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-1 flex-col gap-2"
                  >
                    <div className="flex items-center justify-between rounded-xl border border-brand-border/60 bg-brand-surface px-3 py-2 text-[11px]">
                      <span className="font-semibold text-brand-text">
                        {isFa ? 'بازار لحظه‌ای' : 'Live Markets'}
                      </span>
                      <TrendingUp className="h-3.5 w-3.5 text-brand-lime" />
                    </div>
                    <div className="flex flex-1 flex-col divide-y divide-brand-border/40 rounded-2xl border border-brand-border/60 bg-[#151A1C] px-3 py-1">
                      {SAMPLE_ASSETS.map((asset) => (
                        <div key={asset.code} className="flex items-center justify-between py-2.5">
                          <div className="flex items-center gap-2">
                            <AssetIcon code={asset.code} size="sm" />
                            <div className="flex flex-col leading-tight">
                              <span className="text-[11px] font-semibold text-brand-text">
                                {isFa ? asset.nameFa : asset.nameEn}
                              </span>
                              <span className="font-mono text-[9.5px] text-brand-text-muted">
                                {asset.code}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col items-end leading-tight">
                            <span
                              dir="ltr"
                              className="font-mono text-[10.5px] font-semibold text-white tabular-nums"
                            >
                              {isFa ? asset.priceFa : asset.priceEn}
                            </span>
                            <span
                              dir="ltr"
                              className={`font-mono text-[9.5px] font-semibold tabular-nums ${
                                asset.positive ? 'text-brand-success' : 'text-brand-danger'
                              }`}
                            >
                              {asset.change}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Link
                      href={`/${locale}/rates`}
                      className="rounded-xl bg-brand-lime py-2 text-center text-[11px] font-bold text-brand-on-lime"
                    >
                      {quickMarketsLabel}
                    </Link>
                  </motion.div>
                )}

                {activeTab === 'swap' && (
                  <motion.div
                    key="swap"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-1 flex-col gap-2.5"
                  >
                    <div className="rounded-2xl border border-brand-border/60 bg-[#151A1C] p-3">
                      <span className="text-[10px] text-brand-text-muted">
                        {isFa ? 'پرداخت می‌کنید' : 'You Pay'}
                      </span>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span dir="ltr" className="font-mono text-lg font-bold text-white tabular-nums">
                          1,000
                        </span>
                        <div className="flex items-center gap-1.5 rounded-lg bg-brand-elevated px-2 py-1">
                          <AssetIcon code="USDT" size="sm" />
                          <span className="font-mono text-[10px] font-bold text-white">USDT</span>
                        </div>
                      </div>
                    </div>

                    <div className="-my-3.5 relative z-10 flex justify-center">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-border bg-brand-bg text-brand-lime">
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    <div className="rounded-2xl border border-brand-border/60 bg-[#151A1C] p-3">
                      <span className="text-[10px] text-brand-text-muted">
                        {isFa ? 'دریافت می‌کنید (تخمینی)' : 'You Receive (Est.)'}
                      </span>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span dir="ltr" className="font-mono text-lg font-bold text-brand-lime tabular-nums">
                          68,450,000
                        </span>
                        <div className="flex items-center gap-1.5 rounded-lg bg-brand-elevated px-2 py-1">
                          <AssetIcon code="IRR" size="sm" />
                          <span className="font-mono text-[10px] font-bold text-white">IRR</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-xl bg-brand-surface px-3 py-2 text-[10px] text-brand-text-muted">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-lime" />
                      <span>
                        {isFa ? 'محاسبه دقیق با نرخ مرجع' : 'Exact decimal reference quote'}
                      </span>
                    </div>

                    <Link
                      href={`/${locale}/converter`}
                      className="mt-auto rounded-xl bg-brand-lime py-2.5 text-center text-[11px] font-bold text-brand-on-lime"
                    >
                      {quickConvertLabel}
                    </Link>
                  </motion.div>
                )}
              </div>

              {/* Authentic iOS App Bottom Tab Bar */}
              <div className="relative z-20 flex flex-col border-t border-brand-border/50 bg-[#101316]/95 px-2 pt-2 pb-1.5">
                <div className="grid grid-cols-4 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[9.5px] font-medium transition-colors cursor-pointer ${
                      activeTab === 'overview' ? 'text-brand-lime' : 'text-brand-text-muted hover:text-brand-text'
                    }`}
                  >
                    <Home className="h-4 w-4" />
                    <span className="whitespace-nowrap">{isFa ? 'خانه' : 'Home'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('markets')}
                    className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[9.5px] font-medium transition-colors cursor-pointer ${
                      activeTab === 'markets' ? 'text-brand-lime' : 'text-brand-text-muted hover:text-brand-text'
                    }`}
                  >
                    <TrendingUp className="h-4 w-4" />
                    <span className="whitespace-nowrap">{quickMarketsLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('swap')}
                    className={`flex flex-col items-center gap-0.5 rounded-lg py-1 text-[9.5px] font-medium transition-colors cursor-pointer ${
                      activeTab === 'swap' ? 'text-brand-lime' : 'text-brand-text-muted hover:text-brand-text'
                    }`}
                  >
                    <ArrowUpDown className="h-4 w-4" />
                    <span className="whitespace-nowrap">{isFa ? 'تبدیل' : 'Swap'}</span>
                  </button>
                  <Link
                    href={`/${locale}/login`}
                    className="flex flex-col items-center gap-0.5 rounded-lg py-1 text-[9.5px] font-medium text-brand-text-muted transition-colors hover:text-brand-lime"
                  >
                    <Wallet className="h-4 w-4" />
                    <span className="whitespace-nowrap">
                      {walletLabel ?? (isFa ? 'حساب' : 'Account')}
                    </span>
                  </Link>
                </div>

                {/* iOS Home Indicator Bar */}
                <div className="mt-2 flex justify-center">
                  <span className="h-[4px] w-[106px] rounded-full bg-white/75" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Optional Minimal Hardware Label beneath Device */}
      {showModelBadge && (
        <div className="mt-4 flex items-center gap-2 text-xs text-brand-text-muted">
          <span className="font-mono font-medium text-brand-text">{style.modelName}</span>
          <span aria-hidden="true">·</span>
          <span>{isFa ? style.labelFa : style.labelEn}</span>
        </div>
      )}
    </div>
  );
}
