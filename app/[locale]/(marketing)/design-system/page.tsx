import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';
import { DesignSystemView } from '@/features/brand/design-system-view';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale);
  return {
    title: `${dict.brand.designSystem.title} — ${dict.common.brandName}`,
    description: dict.brand.designSystem.subtitle,
  };
}

export default async function DesignSystemPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const safeLocale = isValidLocale(locale) ? locale : 'fa';
  const dict = getDictionary(safeLocale);

  return <DesignSystemView dict={dict} />;
}
