'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Download, QrCode, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { IPhoneMockup, type IPhoneFinish } from '@/components/ui/iphone-mockup';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';

const BiternoHeroScene = dynamic(
  () => import('@/components/three/biterno-hero-scene').then((m) => m.BiternoHeroScene),
  { ssr: false }
);

const MODEL_OPTIONS: ReadonlyArray<{
  id: IPhoneFinish;
  model: string;
  labelFa: string;
  labelEn: string;
  swatch: string;
}> = [
  {
    id: 'natural-titanium',
    model: 'iPhone 15 Pro',
    labelFa: 'تیتانیوم طبیعی',
    labelEn: 'Natural Titanium',
    swatch: '#A9A49A',
  },
  {
    id: 'black-titanium',
    model: 'iPhone 15 Pro',
    labelFa: 'تیتانیوم مشکی',
    labelEn: 'Black Titanium',
    swatch: '#272B2E',
  },
  {
    id: 'deep-purple',
    model: 'iPhone 14 Pro',
    labelFa: 'بنفش تیره',
    labelEn: 'Deep Purple',
    swatch: '#594A6B',
  },
];

export function DownloadView({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [modalPlatform, setModalPlatform] = useState<'android' | 'ios' | null>(null);
  const [phoneFinish, setPhoneFinish] = useState<IPhoneFinish>('natural-titanium');
  const isFa = locale === 'fa';

  return (
    <div className="flex flex-col">
      <section className="relative overflow-hidden border-b border-brand-border bg-brand-bg py-12 sm:py-16">
        <BiternoHeroScene alignSide={isFa ? 'left' : 'right'} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background: isFa
              ? 'linear-gradient(270deg, rgba(17,20,22,0.92) 0%, rgba(17,20,22,0.72) 52%, rgba(17,20,22,0.58) 100%)'
              : 'linear-gradient(90deg, rgba(17,20,22,0.92) 0%, rgba(17,20,22,0.72) 52%, rgba(17,20,22,0.58) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <span className="inline-flex items-center gap-2 self-start rounded-full border border-brand-border bg-brand-surface px-3.5 py-1.5 text-xs font-semibold text-brand-lime">
              <Smartphone className="h-3.5 w-3.5" />
              <span>{dict.download.badge}</span>
            </span>

            <h1 className="font-display text-3xl font-extrabold leading-tight text-brand-text sm:text-4xl">
              {dict.download.heroTitleStart}
              <span className="text-brand-lime">{dict.download.heroTitleHighlight}</span>
            </h1>

            <p className="max-w-xl text-sm sm:text-base leading-7 text-brand-text-muted">
              {dict.download.heroSubtitle}
            </p>

            {/* Platform Download Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-brand-border bg-brand-surface p-5">
                <div>
                  <h2 className="text-base font-bold text-brand-text">
                    {dict.download.androidTitle}
                  </h2>
                  <p className="mt-1 text-xs text-brand-text-muted">
                    {dict.download.androidSubtitle}
                  </p>
                </div>
                <Button
                  variant="lime"
                  size="md"
                  onClick={() => setModalPlatform('android')}
                  className="w-full"
                >
                  <Download className="h-4 w-4" />
                  <span>{dict.download.androidBtn}</span>
                </Button>
              </div>

              <div className="flex flex-col justify-between gap-4 rounded-xl border border-brand-border bg-brand-surface p-5">
                <div>
                  <h2 className="text-base font-bold text-brand-text">
                    {dict.download.iosTitle}
                  </h2>
                  <p className="mt-1 text-xs text-brand-text-muted">
                    {dict.download.iosSubtitle}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setModalPlatform('ios')}
                  className="w-full"
                >
                  <Smartphone className="h-4 w-4 text-brand-lime" />
                  <span>{dict.download.iosBtn}</span>
                </Button>
              </div>
            </div>

            {/* QR Box */}
            <div className="flex items-center gap-4 rounded-xl border border-brand-border bg-brand-surface p-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-brand-border bg-brand-bg text-brand-lime">
                <QrCode className="h-9 w-9" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-brand-text">
                  {dict.download.qrTitle}
                </h3>
                <p className="mt-0.5 text-xs text-brand-text-muted">
                  {dict.download.qrSubtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Interactive iPhone 15 Pro / 14 Pro Hardware Mockup */}
          <div className="flex flex-col items-center gap-5 lg:col-span-5">
            <IPhoneMockup
              locale={locale}
              brandLabel={dict.download.phoneMockup.brand}
              balanceLabel={dict.download.phoneMockup.balanceLabel}
              balanceValue={dict.download.phoneMockup.balanceValue}
              changeLabel={dict.download.phoneMockup.change}
              quickConvertLabel={dict.download.phoneMockup.quickConvert}
              quickMarketsLabel={dict.download.phoneMockup.quickMarkets}
              finish={phoneFinish}
              showModelBadge
            />

            {/* iPhone Model & Finish Switcher */}
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface/95 p-1.5">
              {MODEL_OPTIONS.map((opt) => {
                const active = phoneFinish === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPhoneFinish(opt.id)}
                    className={`inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-brand-elevated text-brand-text ring-1 ring-brand-lime/70'
                        : 'text-brand-text-muted hover:text-brand-text'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: opt.swatch }}
                    />
                    <span className="font-mono text-[11px]">{opt.model}</span>
                    <span className="hidden sm:inline text-[11px] opacity-80">
                      {isFa ? opt.labelFa : opt.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step PWA Install Guide */}
      <section className="bg-brand-surface py-12 sm:py-14">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-6 px-4 sm:px-6">
          <h2 className="text-xl font-bold text-brand-text sm:text-2xl">
            {dict.download.stepsTitle}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {dict.download.steps.map((step) => (
              <div
                key={step.num}
                className="flex flex-col gap-2 rounded-xl border border-brand-border bg-brand-bg p-5"
              >
                <span className="font-mono text-sm font-bold text-brand-lime">{step.num}</span>
                <h3 className="text-base font-semibold text-brand-text">{step.title}</h3>
                <p className="text-xs leading-6 text-brand-text-muted">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Dialog
        open={modalPlatform !== null}
        onClose={() => setModalPlatform(null)}
        title={dict.download.modalTitle}
        closeLabel={dict.common.actions.close}
      >
        <div className="flex flex-col gap-4">
          <p className="text-sm leading-6 text-brand-text-muted">{dict.download.modalDesc}</p>
          <Button variant="lime" onClick={() => setModalPlatform(null)} className="w-full">
            {dict.common.actions.close}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
