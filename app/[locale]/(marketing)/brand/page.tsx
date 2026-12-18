import type { Metadata } from 'next';
import { BrandIdentityView } from '@/features/brand/brand-identity-view';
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
    title: `${dict.brand.title} — ${dict.common.brandName}`,
    description: dict.brand.subtitle,
  };
}

export default async function BrandPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale: Locale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);

  return <BrandIdentityView locale={safeLocale} dict={dict} />;
}
