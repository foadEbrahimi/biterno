'use client';

import React, { useId } from 'react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

export interface TabOption<T extends string = string> {
  readonly id: T;
  readonly label: string;
}

interface TabsProps<T extends string> {
  options: readonly TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
  fullWidth?: boolean;
}

export function Tabs<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
  fullWidth = false,
}: TabsProps<T>) {
  const indicatorId = useId();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        'inline-flex items-center gap-1 rounded-lg border border-brand-border bg-brand-elevated p-1 overflow-x-auto max-w-full',
        fullWidth && 'grid w-full',
        className
      )}
      style={
        fullWidth
          ? { gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }
          : undefined
      }
    >
      {options.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative rounded-md px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer',
              selected
                ? 'text-brand-text'
                : 'text-brand-text-muted hover:text-brand-text'
            )}
          >
            {selected && (
              <motion.span
                layoutId={`active-tab-${indicatorId}`}
                transition={{
                  type: 'spring',
                  stiffness: 440,
                  damping: 36,
                  mass: 0.7,
                }}
                aria-hidden="true"
                className="absolute inset-0 rounded-md border border-brand-border bg-brand-surface shadow-sm"
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}
