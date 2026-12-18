import Link from 'next/link';
import { BiternoSymbol } from '@/components/layout/biterno-logo';

export const dynamic = 'force-dynamic';

export default function LocaleNotFound() {
  return (
    <main className="min-h-[100vh] flex flex-col items-center justify-center p-6 bg-brand-bg text-brand-text">
      <div className="w-full max-w-[480px] bg-brand-surface border border-brand-border rounded-xl p-8 flex flex-col items-center text-center gap-4 shadow-xl">
        <div className="flex items-center gap-2 mb-2">
          <BiternoSymbol variant="horizontal" size={32} />
          <span className="font-title text-base font-semibold text-brand-text">بیترنو</span>
        </div>
        <span className="font-mono text-5xl font-extrabold text-brand-text tabular-nums">404</span>
        <h1 className="font-headline text-xl font-bold text-brand-text">صفحه موردنظر پیدا نشد / Page Not Found</h1>
        <p className="text-sm text-brand-text-muted">
          ممکنه آدرس اشتباه باشه یا صفحه منتقل شده باشه. / The requested page does not exist or has been moved.
        </p>
        <Link
          href="/fa/dashboard"
          className="mt-2 px-6 py-2.5 rounded-md bg-brand-lime text-brand-on-lime font-label text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          بازگشت به داشبورد / Back to Dashboard
        </Link>
      </div>
    </main>
  );
}
