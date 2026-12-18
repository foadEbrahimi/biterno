'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { BiternoLogo } from './biterno-logo';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';

export function SiteFooter({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
    }
  };

  const ArrowIcon = locale === 'fa' ? ArrowLeft : ArrowRight;

  return (
    <footer className="border-t border-brand-border bg-brand-surface pb-20 md:pb-0">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 px-4 py-12 sm:px-6 md:grid-cols-12">
        <div className="flex flex-col gap-3 md:col-span-4">
          <BiternoLogo variant="horizontal" locale={locale} size={30} />
          <p className="max-w-xs text-sm text-brand-text-muted leading-relaxed">
            {dict.common.footer.description}
          </p>
          <p className="text-xs text-brand-lime/90">{dict.common.footer.disclaimer}</p>
        </div>

        <div className="flex flex-col gap-2.5 md:col-span-2">
          <h3 className="text-sm font-semibold text-brand-text">
            {dict.common.footer.aboutTitle}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-brand-text-muted">
            <li>
              <Link href={`/${locale}/rates`} className="hover:text-brand-lime transition-colors">
                {dict.common.footer.aboutLinks.markets}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/converter`} className="hover:text-brand-lime transition-colors">
                {dict.common.footer.aboutLinks.converter}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/brand`} className="hover:text-brand-lime transition-colors">
                {dict.common.footer.aboutLinks.brandIdentity}
              </Link>
            </li>
            <li>
              <Link href={`/${locale}/design-system`} className="hover:text-brand-lime transition-colors">
                {dict.common.footer.aboutLinks.designSystem}
              </Link>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 md:col-span-3">
          <h3 className="text-sm font-semibold text-brand-text">
            {dict.common.footer.contactTitle}
          </h3>
          <ul className="flex flex-col gap-2 text-sm text-brand-text-muted">
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0 text-brand-lime" />
              <span>{dict.common.footer.location}</span>
            </li>
            <li className="flex items-center gap-2 font-mono tabular-nums">
              <Phone className="h-4 w-4 shrink-0 text-brand-lime" />
              <span dir="ltr">{dict.common.footer.phone}</span>
            </li>
            <li className="flex items-center gap-2 font-mono text-xs">
              <Mail className="h-4 w-4 shrink-0 text-brand-lime" />
              <span dir="ltr">{dict.common.footer.email}</span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 md:col-span-3">
          <h3 className="text-sm font-semibold text-brand-text">
            {dict.common.footer.newsletterTitle}
          </h3>
          <p className="text-sm text-brand-text-muted">
            {dict.common.footer.newsletterDesc}
          </p>
          <form onSubmit={handleSubscribe} className="flex items-center gap-1.5">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={dict.common.footer.newsletterPlaceholder}
              className="min-w-0 flex-1 rounded-md border border-brand-border bg-brand-bg px-3 py-2 text-sm text-brand-text placeholder:text-brand-text-muted focus:border-brand-lime focus:outline-none"
            />
            <button
              type="submit"
              aria-label={dict.common.footer.newsletterSubmit}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-lime text-brand-on-lime hover:brightness-105 cursor-pointer"
            >
              <ArrowIcon className="h-4 w-4" />
            </button>
          </form>
          {subscribed && (
            <p className="text-xs text-brand-success">{dict.common.footer.newsletterThanks}</p>
          )}
        </div>
      </div>

      <div className="border-t border-brand-border bg-brand-bg">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-brand-text-muted sm:px-6">
          <span>{dict.common.footer.copyright}</span>
          <div className="flex items-center gap-4">
            <Link href={`/${locale}/brand`} className="hover:text-brand-text">
              {dict.common.nav.brand}
            </Link>
            <span>•</span>
            <Link href={`/${locale}/design-system`} className="hover:text-brand-text">
              {dict.common.nav.designSystem}
            </Link>
            <span>•</span>
            <Link href={`/${locale}/dashboard?tab=tickets`} className="hover:text-brand-text">
              {dict.common.footer.support}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
