import type { Metadata } from 'next';
import { HomeView } from '@/features/home/home-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { marketService } from '@/server/services/market.service';
import type { Locale } from '@/types/domain';

const baseUrl = 'https://biterno.foad-ebrahimi.ir';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const isFa = safeLocale === 'fa';
  const dict = getDictionary(safeLocale);

  const title = dict.home.metaTitle;
  const description = dict.home.metaDescription;

  const ogImage = {
    url: isFa ? '/og/fa.png' : '/og/en.png',
    width: 1200,
    height: 630,
    alt: title,
  };

  return {
    title,
    description,
    metadataBase: new URL(baseUrl),

    alternates: {
      canonical: `${baseUrl}/${safeLocale}`,
      languages: {
        en: `${baseUrl}/en`,
        fa: `${baseUrl}/fa`,
        'x-default': `${baseUrl}/fa`,
      },
    },

    openGraph: {
      title,
      description,
      url: `${baseUrl}/${safeLocale}`,
      siteName: 'Biterno',
      locale: isFa ? 'fa_IR' : 'en_US',
      type: 'website',
      images: [ogImage],
    },

    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },

    robots: {
      index: true,
      follow: true,
    },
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
