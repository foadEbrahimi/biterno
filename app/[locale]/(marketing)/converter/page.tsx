import type { Metadata } from 'next';
import { ExchangeConverter } from '@/features/exchange/exchange-converter';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { currencyCodeSchema } from '@/lib/validators/schemas';
import { marketService } from '@/server/services/market.service';
import type { CurrencyCode, Locale } from '@/types/domain';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: `${dict.exchange.title} — ${dict.common.brandName}`,
    description: dict.exchange.subtitle,
  };
}

export default async function ConverterPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ from?: string; to?: string; amount?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);
  const currencies = await marketService.listMarkets();

  const parsedFrom = currencyCodeSchema.safeParse(sp.from?.toUpperCase());
  const parsedTo = currencyCodeSchema.safeParse(sp.to?.toUpperCase());
  const initialFrom: CurrencyCode = parsedFrom.success ? parsedFrom.data : 'USD';
  const initialTo: CurrencyCode = parsedTo.success ? parsedTo.data : 'IRR';

  return (
    <ExchangeConverter
      locale={safeLocale}
      dict={dict}
      currencies={currencies}
      initialFrom={initialFrom}
      initialTo={initialTo}
      initialAmount={sp.amount || '2500'}
    />
  );
}
