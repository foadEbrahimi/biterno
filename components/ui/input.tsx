import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, hasError, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'w-full rounded-lg border bg-brand-bg px-3.5 py-2.5 text-sm text-brand-text placeholder:text-brand-text-muted transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-lime disabled:cursor-not-allowed disabled:opacity-50',
        hasError
          ? 'border-brand-danger focus:border-brand-danger'
          : 'border-brand-border focus:border-brand-lime',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
