'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, QrCode, Smartphone } from 'lucide-react';
import { BiternoSymbol } from '@/components/layout/biterno-logo';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';

export function DownloadView({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [modalPlatform, setModalPlatform] = useState<'android' | 'ios' | null>(null);

  return (
    <div className="flex flex-col">
      <section className="hero-grid border-b border-brand-border bg-brand-bg py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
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

          {/* Phone Mockup */}
          <div className="flex justify-center lg:col-span-5">
            <div className="w-[290px] rounded-[36px] border-4 border-brand-border bg-brand-surface p-4 shadow-2xl">
              <div className="mx-auto mb-4 h-5 w-24 rounded-full bg-brand-bg" />
              <div className="flex flex-col gap-4 rounded-2xl border border-brand-border bg-brand-bg p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BiternoSymbol variant="favicon" size={26} />
                    <span className="text-sm font-bold text-brand-text">
                      {dict.download.phoneMockup.brand}
                    </span>
                  </div>
                  <span className="rounded bg-positive-surface px-2 py-0.5 font-mono text-[11px] text-brand-success tabular-nums">
                    {dict.download.phoneMockup.change}
                  </span>
                </div>

                <div className="rounded-xl border border-brand-border bg-brand-surface p-4">
                  <span className="text-[11px] text-brand-text-muted">
                    {dict.download.phoneMockup.balanceLabel}
                  </span>
                  <div className="mt-1 font-mono text-lg font-bold text-brand-text tabular-nums" dir="ltr">
                    {dict.download.phoneMockup.balanceValue}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href={`/${locale}/converter`}
                    className="rounded-lg bg-brand-lime py-2.5 text-center text-xs font-semibold text-brand-on-lime"
                  >
                    {dict.download.phoneMockup.quickConvert}
                  </Link>
                  <Link
                    href={`/${locale}/rates`}
                    className="rounded-lg border border-brand-border bg-brand-surface py-2.5 text-center text-xs font-semibold text-brand-text"
                  >
                    {dict.download.phoneMockup.quickMarkets}
                  </Link>
                </div>
              </div>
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
          <div className="rounded-xl border border-brand-border bg-brand-bg p-3.5 font-mono text-xs text-brand-lime" dir="ltr">
            Platform Preview: {modalPlatform?.toUpperCase()} — Biterno v1.2 PWA Ready
          </div>
          <Button variant="lime" onClick={() => setModalPlatform(null)} className="w-full">
            {dict.common.actions.close}
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
