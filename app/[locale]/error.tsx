'use client';

import Link from 'next/link';
import { Server } from 'lucide-react';
import { BiternoSymbol } from '@/components/layout/biterno-logo';

export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-[100vh] flex flex-col items-center justify-center p-6 bg-brand-bg text-brand-text">
      <div className="w-full max-w-[480px] bg-brand-surface border border-brand-border rounded-xl p-8 flex flex-col items-center text-center gap-4 shadow-xl">
        <div className="flex items-center gap-2 mb-1">
          <BiternoSymbol variant="horizontal" size={32} />
          <span className="font-title text-base font-semibold text-brand-text">بیترنو</span>
        </div>
        <div className="w-14 h-14 rounded-full bg-brand-warning/10 text-brand-warning flex items-center justify-center">
          <Server className="h-7 w-7" />
        </div>
        <span className="font-mono text-4xl font-extrabold text-brand-text tabular-nums">500</span>
        <h1 className="font-headline text-lg font-bold text-brand-text">مشکلی در پردازش درخواست پیش اومد / Server Error</h1>
        <p className="text-sm text-brand-text-muted">
          {error.message || 'لطفاً کمی بعد دوباره تلاش کن. / Please try again in a few moments.'}
        </p>
        <div className="flex items-center gap-3 mt-3">
          <button
            type="button"
            onClick={reset}
            className="px-6 py-2.5 rounded-md bg-brand-lime text-brand-on-lime font-label text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer"
          >
            تلاش مجدد / Try Again
          </button>
          <Link
            href="/fa/dashboard"
            className="px-5 py-2.5 rounded-md bg-brand-elevated text-brand-text font-label text-sm font-semibold hover:border-brand-lime transition-colors"
          >
            بازگشت به داشبورد / Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
