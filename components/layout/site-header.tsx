'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Smartphone, User, X } from 'lucide-react';
import { BiternoLogo } from './biterno-logo';
import { LanguageSwitcher } from './language-switcher';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';
import { cn } from '@/lib/utils';

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const pathname = usePathname() || `/${locale}`;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: `/${locale}`, label: dict.common.nav.home, exact: true },
    { href: `/${locale}/rates`, label: dict.common.nav.markets, exact: false },
    { href: `/${locale}/converter`, label: dict.common.nav.converter, exact: true },
    {
      href: `/${locale}/download`,
      label: dict.common.nav.download,
      exact: true,
      accentIcon: true,
    },
    { href: `/${locale}/brand`, label: dict.common.nav.brand, exact: true },
  ];

  const isActive = (href: string, exact: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-brand-bg/95 backdrop-blur-md">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={`/${locale}`} className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime rounded-md">
          <BiternoLogo variant="horizontal" locale={locale} size={34} />
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label={dict.common.nav.home}
          className="hidden lg:flex items-center gap-6"
        >
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'inline-flex items-center gap-1.5 py-6 text-sm font-semibold border-b-2 transition-colors duration-150 whitespace-nowrap',
                  active
                    ? 'border-brand-lime text-brand-lime'
                    : item.accentIcon
                      ? 'border-transparent text-brand-lime/90 hover:text-brand-text'
                      : 'border-transparent text-brand-text-muted hover:text-brand-text'
                )}
              >
                {item.accentIcon && <Smartphone className="h-4 w-4" />}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Desktop & Tablet Actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Suspense fallback={<div className="h-8 w-14 rounded-md bg-brand-surface" />}>
            <LanguageSwitcher locale={locale} label={dict.common.language.switchLabel} />
          </Suspense>

          <Link
            href={`/${locale}/login`}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-surface px-3.5 py-2 text-xs font-semibold text-brand-text hover:border-brand-lime transition-colors duration-150"
          >
            <User className="h-3.5 w-3.5 text-brand-lime" />
            <span>{dict.common.nav.login}</span>
          </Link>

          <Link
            href={`/${locale}/dashboard`}
            className="inline-flex items-center gap-1.5 rounded-md bg-brand-lime px-4 py-2 text-xs sm:text-sm font-semibold text-brand-on-lime hover:brightness-105 transition-all duration-150"
          >
            <span>{dict.common.nav.dashboard}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="inline-flex lg:hidden h-9 w-9 items-center justify-center rounded-md border border-brand-border bg-brand-surface text-brand-text hover:border-brand-lime cursor-pointer"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Tablet/Mobile Slide Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-brand-border bg-brand-surface px-4 py-4">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold',
                    active
                      ? 'bg-brand-elevated text-brand-lime'
                      : 'text-brand-text-muted hover:bg-brand-elevated hover:text-brand-text'
                  )}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Link
              href={`/${locale}/design-system`}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-semibold text-brand-text-muted hover:bg-brand-elevated hover:text-brand-text"
            >
              <span>{dict.common.nav.designSystem}</span>
            </Link>
            <Link
              href={`/${locale}/login`}
              onClick={() => setMobileMenuOpen(false)}
              className="mt-2 flex items-center justify-center rounded-lg border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm font-semibold text-brand-text"
            >
              {dict.common.nav.login}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
