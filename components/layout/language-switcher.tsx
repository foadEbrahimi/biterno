'use client';

import React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Globe } from 'lucide-react';
import { LOCALE_COOKIE_NAME, swapLocaleInPath } from '@/lib/i18n/config';
import type { Locale } from '@/types/domain';
import { cn } from '@/lib/utils';

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
  className?: string;
}

export function LanguageSwitcher({
  locale,
  label,
  className,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || `/${locale}`;
  const searchParams = useSearchParams();
  const router = useRouter();

  const nextLocale: Locale = locale === 'fa' ? 'en' : 'fa';

  const handleSwitch = () => {
    document.cookie = `${LOCALE_COOKIE_NAME}=${nextLocale}; path=/; max-age=31536000; samesite=lax`;
    const nextPath = swapLocaleInPath(pathname, nextLocale);
    const qs = searchParams.toString();
    router.push(qs ? `${nextPath}?${qs}` : nextPath);
  };

  return (
    <button
      type="button"
      onClick={handleSwitch}
      aria-label={label}
      data-testid="language-switcher"
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-brand-border bg-brand-surface px-2.5 py-2 text-xs font-semibold text-brand-text hover:border-brand-lime transition-colors duration-150 cursor-pointer',
        className
      )}
    >
      <Globe className="h-3.5 w-3.5 text-brand-lime" />
      <span className="font-mono uppercase">{nextLocale === 'en' ? 'EN' : 'FA'}</span>
    </button>
  );
}
