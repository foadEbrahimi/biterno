import React from 'react';
import { AlertCircle, Inbox, Info } from 'lucide-react';
import { Button } from './button';
import { Skeleton } from './skeleton';

export function LoadingState({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-brand-border bg-brand-surface p-5">
      <Skeleton className="h-6 w-48" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" />
      ))}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-brand-border bg-brand-surface px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-border bg-brand-elevated text-brand-text-muted">
        <Inbox className="h-6 w-6" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-bold text-brand-text">{title}</h3>
        <p className="max-w-md text-sm text-brand-text-muted">{description}</p>
      </div>
      {actionLabel && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction} className="mt-2">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
}: {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-brand-danger/40 bg-negative-surface px-6 py-10 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-brand-danger/40 bg-brand-bg text-brand-danger">
        <AlertCircle className="h-5 w-5" />
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-base font-bold text-brand-text">{title}</h3>
        <p className="max-w-md text-sm text-brand-text-muted">{description}</p>
      </div>
      {retryLabel && onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export function DemoNoticeBanner({
  text,
  className = '',
}: {
  text: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border border-brand-lime/30 bg-brand-elevated/80 px-4 py-3 text-xs text-brand-text-muted ${className}`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-lime" />
      <span>{text}</span>
    </div>
  );
}

export function OfflineState({ onRetry }: { onRetry?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-brand-border bg-brand-surface p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-elevated text-brand-text">
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">wifi_off</span>
      </div>
      <h3 className="text-lg font-bold text-brand-text">ارتباط با سرور برقرار نیست</h3>
      <p className="max-w-sm text-sm text-brand-text-muted">اتصال اینترنت یا ارتباط با سرویس رو بررسی کن.</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry} className="mt-2 bg-brand-lime text-brand-on-lime font-semibold">
          تلاش مجدد
        </Button>
      )}
    </div>
  );
}

export function MaintenanceState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-brand-border bg-brand-surface p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-soft-light text-brand-on-lime">
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">build_circle</span>
      </div>
      <h3 className="text-lg font-bold text-brand-text">بیترنو در حال به‌روزرسانیه</h3>
      <p className="max-w-sm text-sm text-brand-text-muted">برای بهتر شدن تجربه شما، موقتاً مشغول به‌روزرسانی سرویس هستیم.</p>
    </div>
  );
}

export function ForbiddenState({ onBack }: { onBack?: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-brand-border bg-brand-surface p-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-negative-surface text-brand-danger">
        <span className="material-symbols-outlined text-2xl" aria-hidden="true">lock</span>
      </div>
      <span className="font-mono text-sm text-brand-text-muted">403</span>
      <h3 className="text-lg font-bold text-brand-text">به این بخش دسترسی نداری</h3>
      <p className="max-w-sm text-sm text-brand-text-muted">برای مشاهده این صفحه، دسترسی حساب کاربری شما کافی نیست.</p>
      {onBack && (
        <Button variant="secondary" size="sm" onClick={onBack} className="mt-2 bg-brand-lime text-brand-on-lime font-semibold">
          بازگشت به داشبورد
        </Button>
      )}
    </div>
  );
}

