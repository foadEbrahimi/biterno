import React from 'react';
import { notFound } from 'next/navigation';
import { LocaleDocumentSync } from '@/components/layout/locale-document-sync';
import { getDirection, isValidLocale, LOCALES } from '@/lib/i18n/config';

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dir = getDirection(locale);

  return (
    <div dir={dir} lang={locale} data-locale={locale} className="min-h-screen">
      <LocaleDocumentSync locale={locale} />
      {children}
    </div>
  );
}
