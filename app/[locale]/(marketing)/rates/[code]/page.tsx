import { notFound } from 'next/navigation';
import { CurrencyDetailView } from '@/features/markets/currency-detail-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { marketService } from '@/server/services/market.service';
import type { Locale } from '@/types/domain';

export const dynamic = 'force-dynamic';

export default async function CurrencyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; code: string }>;
}) {
  const { locale, code } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);

  const [currency, allMarkets] = await Promise.all([
    marketService.getMarketByCode(code),
    marketService.listMarkets(),
  ]);

  if (!currency) {
    notFound();
  }

  const relatedCurrencies = allMarkets.filter((m) => m.code !== currency.code).slice(0, 4);

  return (
    <CurrencyDetailView
      locale={safeLocale}
      dict={dict}
      currency={currency}
      relatedCurrencies={relatedCurrencies}
    />
  );
}
