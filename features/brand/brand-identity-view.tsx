import React from 'react';
import Link from 'next/link';
import { BiternoLogo, BiternoSymbol, type LogoVariant } from '@/components/layout/biterno-logo';
import { Badge } from '@/components/ui/badge';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';

export function BrandIdentityView({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const swatches = [
    { label: 'Brand BG', hex: '#111416', bg: 'bg-brand-bg border border-brand-border' },
    { label: 'Surface Primary', hex: '#1B2123', bg: 'bg-brand-surface border border-brand-border' },
    { label: 'Surface Elevated', hex: '#252D2F', bg: 'bg-brand-elevated border border-brand-border' },
    { label: 'Brand Accent (Lime)', hex: '#B8E45A', bg: 'bg-brand-lime' },
    { label: 'Soft Light', hex: '#E7EDE1', bg: 'bg-brand-soft-light' },
    { label: 'Light BG', hex: '#F7F8F4', bg: 'bg-brand-light-bg' },
    { label: 'Success', hex: '#35B879', bg: 'bg-brand-success' },
    { label: 'Danger', hex: '#F06D67', bg: 'bg-brand-danger' },
    { label: 'Warning', hex: '#E8B85C', bg: 'bg-brand-warning' },
  ];

  return (
    <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-border pb-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-xs font-semibold text-brand-lime" dir="ltr">
            {dict.brand.eyebrow}
          </span>
          <h1 className="text-2xl font-bold text-brand-text sm:text-3xl">
            {dict.brand.title}
          </h1>
          <p className="max-w-2xl text-sm text-brand-text-muted">{dict.brand.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="lime">{dict.brand.approvedBadge}</Badge>
          <Link
            href={`/${locale}/design-system`}
            className="rounded-md border border-brand-border bg-brand-surface px-4 py-2 text-xs font-semibold text-brand-text hover:border-brand-lime"
          >
            {dict.common.nav.designSystem}
          </Link>
        </div>
      </div>

      {/* Logo Variations */}
      <section className="flex flex-col gap-5">
        <h2 className="text-xl font-bold text-brand-text">{dict.brand.variationsTitle}</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {dict.brand.variations.map((v) => {
            const variant = v.id as LogoVariant;
            const isLightCanvas = variant === 'mono-dark';
            return (
              <div
                key={v.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-brand-border bg-brand-surface p-5"
              >
                <span className="text-xs font-semibold text-brand-text-muted">{v.title}</span>
                <div
                  dir="ltr"
                  className={`flex h-28 items-center justify-center rounded-lg border border-brand-border ${
                    isLightCanvas ? 'bg-brand-light-bg' : 'bg-brand-bg'
                  }`}
                >
                  {variant === 'horizontal' || variant === 'mono-dark' ? (
                    <BiternoLogo variant={variant} locale={locale} size={36} />
                  ) : variant === 'favicon' ? (
                    <div className="flex items-center gap-3">
                      <BiternoSymbol variant="favicon" size={32} />
                      <BiternoSymbol variant="favicon" size={20} />
                    </div>
                  ) : (
                    <BiternoSymbol variant={variant} size={46} />
                  )}
                </div>
                <span className="text-xs text-brand-text-muted">{v.desc}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Palette & Typography */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 rounded-xl border border-brand-border bg-brand-surface p-6 lg:col-span-7">
          <h2 className="text-lg font-bold text-brand-text">{dict.brand.paletteTitle}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {swatches.map((s) => (
              <div
                key={s.hex}
                className="flex items-center gap-3 rounded-lg border border-brand-border bg-brand-bg p-3"
              >
                <span className={`h-9 w-9 shrink-0 rounded-md ${s.bg}`} />
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-brand-text">{s.label}</span>
                  <span className="font-mono text-xs text-brand-text-muted" dir="ltr">
                    {s.hex}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-xl bg-brand-light-bg p-6 text-brand-light-text lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-brand-light-text">
              {dict.brand.typographyTitle}
            </h2>
            <span className="font-mono text-xs text-brand-light-muted" dir="ltr">
              IBM Plex Sans Arabic + IBM Plex Mono
            </span>
          </div>
          <div className="flex flex-col gap-3">
            <div className="border-b border-brand-soft-light pb-3">
              <span className="font-mono text-xs text-brand-light-muted" dir="ltr">
                Display / 44px Extrabold
              </span>
              <div className="mt-1 text-2xl font-extrabold text-brand-light-text">
                {dict.common.tagline}
              </div>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm text-brand-light-muted">Tabular Numerals</span>
              <span className="font-mono text-xl font-bold text-brand-light-text tabular-nums" dir="ltr">
                1,250.00 USDT
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
