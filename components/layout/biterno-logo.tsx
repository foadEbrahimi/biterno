import React from 'react';
import { cn } from '@/lib/utils';
import type { Locale } from '@/types/domain';

export type LogoVariant = 'horizontal' | 'symbol' | 'mono-dark' | 'mono-light' | 'favicon';

interface BiternoLogoProps {
  variant?: LogoVariant;
  locale?: Locale;
  size?: number;
  className?: string;
  showPersianTitle?: boolean;
}

export function BiternoSymbol({
  variant = 'horizontal',
  size = 34,
  className,
}: {
  variant?: LogoVariant;
  size?: number;
  className?: string;
}) {
  if (variant === 'favicon') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className={className}
      >
        <rect width="36" height="36" rx="9" fill="#111416" stroke="#343D3E" />
        <path
          d="M9 14.5C9 11.4624 11.4624 9 14.5 9H22.5L18.5 14H14.5C13.9477 14 13.5 14.4477 13.5 15V17.5H20.5L16.5 22.5H9V14.5Z"
          fill="#B8E45A"
        />
        <path
          d="M27 21.5C27 24.5376 24.5376 27 21.5 27H13.5L17.5 22H21.5C22.0523 22 22.5 21.5523 22.5 21V18.5H15.5L19.5 13.5H27V21.5Z"
          fill="#F2F4EF"
        />
      </svg>
    );
  }

  const topFill =
    variant === 'mono-dark'
      ? '#111416'
      : variant === 'mono-light'
        ? '#F2F4EF'
        : '#B8E45A';

  const bottomFill =
    variant === 'mono-dark'
      ? '#111416'
      : variant === 'mono-light'
        ? '#A0AAA3'
        : '#F2F4EF';

  const bottomOpacity = variant === 'mono-dark' ? 0.55 : 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M5 14C5 9.58172 8.58172 6 13 6H25L20 12.5H13.5C12.1193 12.5 11 13.6193 11 15V18H21.5L16.5 24.5H5V14Z"
        fill={topFill}
      />
      <path
        d="M31 22C31 26.4183 27.4183 30 23 30H11L16 23.5H22.5C23.8807 23.5 25 22.3807 25 21V18H14.5L19.5 11.5H31V22Z"
        fill={bottomFill}
        fillOpacity={bottomOpacity}
      />
    </svg>
  );
}

export function BiternoLogo({
  variant = 'horizontal',
  locale = 'fa',
  size = 34,
  className,
  showPersianTitle = true,
}: BiternoLogoProps) {
  if (variant === 'symbol' || variant === 'favicon') {
    return <BiternoSymbol variant={variant} size={size} className={className} />;
  }

  const textColor =
    variant === 'mono-dark' ? 'text-brand-light-text' : 'text-brand-text';
  const mutedColor =
    variant === 'mono-dark' ? 'text-brand-light-muted' : 'text-brand-text-muted';

  return (
    <span className={cn('inline-flex items-center gap-2.5 shrink-0', className)}>
      <BiternoSymbol variant={variant} size={size} />
      <span className="flex items-baseline gap-2">
        {locale === 'fa' && showPersianTitle && (
          <span className={cn('font-title text-[16px] font-semibold leading-none', textColor)}>
            بیترنو
          </span>
        )}
        <span
          dir="ltr"
          className={cn(
            'font-mono text-[14px] font-bold tracking-tight lowercase leading-none',
            locale === 'fa' && showPersianTitle ? mutedColor : textColor
          )}
        >
          biterno
        </span>
      </span>
    </span>
  );
}
