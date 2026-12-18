import type { Metadata } from 'next';
import { MarketsView } from '@/features/markets/markets-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { marketService } from '@/server/services/market.service';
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
    title: `${dict.markets.title} — ${dict.common.brandName}`,
    description: dict.markets.subtitle,
  };
}

export default async function RatesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);
  const markets = await marketService.listMarkets();

  return <MarketsView locale={safeLocale} dict={dict} initialMarkets={markets} />;
}
