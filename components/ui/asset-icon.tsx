import React from 'react';
import { cn } from '@/lib/utils';

export type AssetIconSize = 'sm' | 'md' | 'lg';

interface AssetIconProps {
  code: string;
  size?: AssetIconSize;
  surface?: 'dark' | 'light';
  className?: string;
}

const SIZE_CLASSES: Record<AssetIconSize, { box: string; glyph: string }> = {
  sm: { box: 'h-8 w-8 rounded-lg', glyph: 'h-4.5 w-4.5' },
  md: { box: 'h-10 w-10 rounded-xl', glyph: 'h-5 w-5' },
  lg: { box: 'h-14 w-14 rounded-2xl', glyph: 'h-7 w-7' },
};

const ICON_META: Record<string, { bg: string; ring: string; color: string }> = {
  BTC: {
    bg: 'bg-[#F7931A]/15',
    ring: 'ring-[#F7931A]/30',
    color: '#F7931A',
  },
  ETH: {
    bg: 'bg-[#627EEA]/15',
    ring: 'ring-[#627EEA]/30',
    color: '#627EEA',
  },
  USDT: {
    bg: 'bg-[#26A17B]/15',
    ring: 'ring-[#26A17B]/30',
    color: '#26A17B',
  },
  USD: {
    bg: 'bg-[#10B981]/15',
    ring: 'ring-[#10B981]/30',
    color: '#10B981',
  },
  EUR: {
    bg: 'bg-[#3B82F6]/15',
    ring: 'ring-[#3B82F6]/30',
    color: '#3B82F6',
  },
  GBP: {
    bg: 'bg-[#8B5CF6]/15',
    ring: 'ring-[#8B5CF6]/30',
    color: '#8B5CF6',
  },
  AED: {
    bg: 'bg-[#14B8A6]/15',
    ring: 'ring-[#14B8A6]/30',
    color: '#14B8A6',
  },
  TRY: {
    bg: 'bg-[#F43F5E]/15',
    ring: 'ring-[#F43F5E]/30',
    color: '#F43F5E',
  },
  IRR: {
    bg: 'bg-[#B8E45A]/15',
    ring: 'ring-[#B8E45A]/35',
    color: '#B8E45A',
  },
};

const LIGHT_ICON_META: Record<string, { bg: string; ring: string; color: string }> = {
  BTC: { bg: 'bg-[#FFF3E0]', ring: 'ring-[#F7931A]/25', color: '#E07D0E' },
  ETH: { bg: 'bg-[#EEF2FF]', ring: 'ring-[#627EEA]/25', color: '#4B63D1' },
  USDT: { bg: 'bg-[#E6F7F1]', ring: 'ring-[#26A17B]/25', color: '#1A8564' },
  USD: { bg: 'bg-[#E6F9F0]', ring: 'ring-[#10B981]/25', color: '#0B8A60' },
  EUR: { bg: 'bg-[#EFF6FF]', ring: 'ring-[#3B82F6]/25', color: '#2563EB' },
  GBP: { bg: 'bg-[#F5F3FF]', ring: 'ring-[#8B5CF6]/25', color: '#6D28D9' },
  AED: { bg: 'bg-[#F0FDFA]', ring: 'ring-[#14B8A6]/25', color: '#0F766E' },
  TRY: { bg: 'bg-[#FFF1F2]', ring: 'ring-[#F43F5E]/25', color: '#BE123C' },
  IRR: { bg: 'bg-[#F0F7DF]', ring: 'ring-[#8AB92D]/35', color: '#5A7D12' },
};

function renderGlyph(code: string, color: string, glyphClass: string) {
  switch (code) {
    case 'BTC':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M10 4v2m4-2v2m-4 12v2m4-2v2M7 6h6.5a3.25 3.25 0 0 1 0 6.5H8m0 0h6.25a3.25 3.25 0 0 1 0 6.5H7m2-13v13"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'ETH':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path d="M12 2.5 5.5 12.2 12 16l6.5-3.8L12 2.5Z" fill={color} fillOpacity="0.9" />
          <path d="M12 2.5v13.5l6.5-3.8L12 2.5Z" fill={color} />
          <path d="M12 17.6 5.5 13.8 12 21.8l6.5-8-6.5 3.8Z" fill={color} fillOpacity="0.75" />
        </svg>
      );
    case 'USDT':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M6.5 5.5h11M12 5.5v13"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <ellipse
            cx="12"
            cy="11.2"
            rx="6.8"
            ry="2.2"
            stroke={color}
            strokeWidth="1.9"
          />
        </svg>
      );
    case 'USD':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M12 3.5v17M15.5 7.5c0-1.5-1.6-2.5-3.5-2.5s-3.5 1-3.5 2.5 1.2 2.2 3.5 2.8 3.5 1.4 3.5 3-1.6 2.7-3.5 2.7-3.5-1.1-3.5-2.7"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'EUR':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M16.8 6.8A6.5 6.5 0 0 0 7 12a6.5 6.5 0 0 0 9.8 5.2M5.5 10.2h8.2M5.5 13.8h7.2"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'GBP':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M16 7.5a3.5 3.5 0 0 0-6.5-1.2C8.8 7.5 9 9.5 9 11v5.5c0 1-.4 2-1.5 2.5h9M6.5 12h7"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'AED':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M12 3.8 19.2 12 12 20.2 4.8 12 12 3.8Z"
            stroke={color}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M12 8.2 15.4 12 12 15.8 8.6 12 12 8.2Z"
            fill={color}
            fillOpacity="0.85"
          />
        </svg>
      );
    case 'TRY':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M9.5 4.5v15m0-11.5 6-2.5m-6 6 6-2.5m-6 10.5c3.8 0 6.5-2.2 6.8-5.8"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'IRR':
      return (
        <svg viewBox="0 0 24 24" className={glyphClass} fill="none" aria-hidden="true">
          <path
            d="M6.5 12.2v2.2c0 2.5 2.1 4.1 5 4.1h1.3c2.6 0 4.7-1.7 4.7-4.3v-1.2"
            stroke={color}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="10.2" cy="7.5" r="1.4" fill={color} />
          <circle cx="14.2" cy="7.5" r="1.4" fill={color} />
        </svg>
      );
    default:
      return (
        <span
          className="font-mono text-[10px] font-bold tracking-tight"
          style={{ color }}
        >
          {code.slice(0, 3)}
        </span>
      );
  }
}

export function AssetIcon({
  code,
  size = 'md',
  surface = 'dark',
  className,
}: AssetIconProps) {
  const normalized = code.toUpperCase();
  const palette = surface === 'light' ? LIGHT_ICON_META : ICON_META;
  const meta = palette[normalized] ?? {
    bg: surface === 'light' ? 'bg-brand-soft-light' : 'bg-brand-elevated',
    ring: 'ring-brand-border',
    color: surface === 'light' ? '#111416' : '#B8E45A',
  };
  const sizing = SIZE_CLASSES[size];

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center ring-1 ring-inset transition-transform duration-150',
        sizing.box,
        meta.bg,
        meta.ring,
        className
      )}
      aria-hidden="true"
    >
      {renderGlyph(normalized, meta.color, sizing.glyph)}
    </span>
  );
}
