'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeftRight, BarChart3, Home, Wallet } from 'lucide-react';
import type { Dictionary } from '@/messages';
import type { Locale } from '@/types/domain';
import { cn } from '@/lib/utils';

export function MobileBottomNav({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const pathname = usePathname() || `/${locale}`;

  const items = [
    { href: `/${locale}`, label: dict.common.mobileNav.home, icon: Home, exact: true },
    { href: `/${locale}/rates`, label: dict.common.mobileNav.markets, icon: BarChart3, exact: false },
    { href: `/${locale}/converter`, label: dict.common.mobileNav.converter, icon: ArrowLeftRight, exact: true },
    { href: `/${locale}/dashboard`, label: dict.common.mobileNav.dashboard, icon: Wallet, exact: false },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-brand-border bg-brand-surface/95 backdrop-blur-md md:hidden"
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-semibold transition-colors',
              active ? 'text-brand-lime' : 'text-brand-text-muted hover:text-brand-text'
            )}
          >
            <Icon className="h-4 w-4" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
