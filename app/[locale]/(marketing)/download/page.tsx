import type { Metadata } from 'next';
import { DownloadView } from '@/features/download/download-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import type { Locale } from '@/types/domain';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: `${dict.common.nav.download} — ${dict.common.brandName}`,
    description: dict.download.heroSubtitle,
  };
}

export default async function DownloadPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);

  return <DownloadView locale={safeLocale} dict={dict} />;
}
