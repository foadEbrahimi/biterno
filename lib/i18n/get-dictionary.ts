import { dictionaries, type Dictionary } from '@/messages';
import { DEFAULT_LOCALE, isValidLocale } from './config';
import type { Locale } from '@/types/domain';

export function getDictionary(locale: string | undefined | null): Dictionary {
  const safeLocale: Locale = isValidLocale(locale) ? locale : DEFAULT_LOCALE;
  return dictionaries[safeLocale];
}
