'use client';

import { useEffect } from 'react';
import type { Locale } from '@/types/domain';
import { getDirection } from '@/lib/i18n/config';

export function LocaleDocumentSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    const dir = getDirection(locale);
    document.documentElement.lang = locale === 'fa' ? 'fa' : 'en';
    document.documentElement.dir = dir;
  }, [locale]);

  return null;
}
