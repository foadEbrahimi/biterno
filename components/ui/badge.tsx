import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-md px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
  {
    variants: {
      variant: {
        default: 'bg-brand-elevated border border-brand-border text-brand-text',
        lime: 'bg-brand-lime text-brand-on-lime font-semibold',
        'lime-outline':
          'bg-brand-elevated border border-brand-lime/40 text-brand-lime',
        positive: 'bg-positive-surface text-brand-success border border-brand-success/30',
        negative: 'bg-negative-surface text-brand-danger border border-brand-danger/30',
        warning: 'bg-warning-surface text-brand-warning border border-brand-warning/30',
        muted: 'bg-brand-elevated text-brand-text-muted border border-brand-border',
        secondary: 'bg-brand-elevated text-brand-text-muted border border-brand-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
