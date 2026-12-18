import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function RootNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-bg text-brand-text font-body p-6">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-brand-border bg-brand-surface p-8 text-center shadow-xl">
        <span className="rounded-full border border-brand-border bg-brand-elevated px-3 py-1 font-mono text-xs text-brand-lime">
          404
        </span>
        <h1 className="text-xl font-bold text-brand-text">صفحه مورد نظر یافت نشد / Page Not Found</h1>
        <p className="text-xs text-brand-text-muted">
          آدرس مورد نظر شما در سامانه بیترنو وجود ندارد.
        </p>
        <Link
          href="/fa"
          className="rounded-lg bg-brand-lime px-5 py-2.5 text-xs font-semibold text-brand-on-lime hover:opacity-90"
        >
          بازگشت به بیترنو / Return Home
        </Link>
      </div>
    </div>
  );
}
