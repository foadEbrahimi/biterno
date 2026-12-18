'use client';

export const dynamic = 'force-dynamic';

export default function RootError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-bg text-brand-text font-body p-6">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-brand-border bg-brand-surface p-8 text-center shadow-xl">
        <span className="rounded-full border border-brand-border bg-negative-surface px-3 py-1 font-mono text-xs text-brand-danger">
          500 Error
        </span>
        <h1 className="text-xl font-bold text-brand-text">خطای سیستمی / System Error</h1>
        <p className="text-xs text-brand-text-muted">
          {error.message || 'An unexpected error occurred in the Biterno demo environment.'}
        </p>
        <button
          type="button"
          onClick={reset}
          className="rounded-lg bg-brand-lime px-5 py-2.5 text-xs font-semibold text-brand-on-lime hover:opacity-90 cursor-pointer"
        >
          تلاش مجدد / Try Again
        </button>
      </div>
    </div>
  );
}
