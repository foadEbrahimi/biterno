import type { Metadata } from 'next';
import { HomeView } from '@/features/home/home-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { marketService } from '@/server/services/market.service';
import type { Locale } from '@/types/domain';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: dict.home.metaTitle,
    description: dict.home.metaDescription,
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);
  const currencies = await marketService.listMarkets();

  return <HomeView locale={safeLocale} dict={dict} currencies={currencies} />;
}
