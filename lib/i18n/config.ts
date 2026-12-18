import type { Locale } from '@/types/domain';

export const LOCALES: readonly Locale[] = ['fa', 'en'] as const;
export const DEFAULT_LOCALE: Locale = 'fa';
export const LOCALE_COOKIE_NAME = 'biterno_locale';

export function isValidLocale(value: string | undefined | null): value is Locale {
  return value === 'fa' || value === 'en';
}

export function getDirection(locale: Locale): 'rtl' | 'ltr' {
  return locale === 'fa' ? 'rtl' : 'ltr';
}

export function swapLocaleInPath(pathname: string, targetLocale: Locale): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments.length === 0) {
    return `/${targetLocale}`;
  }
  if (isValidLocale(segments[0])) {
    const rest = segments.slice(1).join('/');
    return rest ? `/${targetLocale}/${rest}` : `/${targetLocale}`;
  }
  return `/${targetLocale}/${segments.join('/')}`;
}

export function formatLocalizedNumber(
  value: number | string,
  locale: Locale,
  maximumFractionDigits = 2
): string {
  const num = typeof value === 'string' ? Number(value.replace(/,/g, '')) : value;
  if (!Number.isFinite(num)) return String(value);
  return new Intl.NumberFormat(locale === 'fa' ? 'en-US' : 'en-US', {
    maximumFractionDigits,
  }).format(num);
}

export function formatLocalizedDateTime(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'fa' ? 'fa-IR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
