import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-md font-label text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap',
  {
    variants: {
      variant: {
        lime: 'bg-brand-lime text-brand-on-lime hover:brightness-105 shadow-sm',
        primary:
          'bg-brand-elevated text-brand-text border border-brand-border hover:border-brand-lime',
        secondary:
          'bg-brand-surface text-brand-text border border-brand-border hover:border-brand-lime',
        outline:
          'bg-transparent text-brand-text border border-brand-border hover:border-brand-lime hover:bg-brand-surface',
        ghost:
          'bg-transparent text-brand-text-muted hover:text-brand-text hover:bg-brand-elevated',
        danger:
          'bg-negative-surface text-brand-danger border border-brand-danger/40 hover:bg-brand-danger hover:text-brand-bg',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-sm',
        icon: 'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'lime',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = 'Button';
