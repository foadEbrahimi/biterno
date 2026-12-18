import { describe, expect, it } from 'vitest';
import { getDirection, isValidLocale, swapLocaleInPath } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/get-dictionary';

describe('Bilingual i18n configuration and dictionaries', () => {
  it('maps Persian to rtl and English to ltr', () => {
    expect(getDirection('fa')).toBe('rtl');
    expect(getDirection('en')).toBe('ltr');
    expect(isValidLocale('fa')).toBe(true);
    expect(isValidLocale('en')).toBe(true);
    expect(isValidLocale('fr')).toBe(false);
  });

  it('swaps locale segment in URL paths while preserving sub-routes', () => {
    expect(swapLocaleInPath('/fa', 'en')).toBe('/en');
    expect(swapLocaleInPath('/fa/rates/USD', 'en')).toBe('/en/rates/USD');
    expect(swapLocaleInPath('/en/converter', 'fa')).toBe('/fa/converter');
    expect(swapLocaleInPath('/rates', 'en')).toBe('/en/rates');
  });

  it('provides complete populated dictionaries for both fa and en', () => {
    const fa = getDictionary('fa');
    const en = getDictionary('en');

    expect(fa.common.brandName).toBe('بیترنو');
    expect(en.common.brandName).toBe('Biterno');
    expect(fa.exchange.title.length).toBeGreaterThan(0);
    expect(en.exchange.title.length).toBeGreaterThan(0);
    expect(fa.dashboard.bots.disclaimer).toBeTruthy();
    expect(en.dashboard.bots.disclaimer).toBeTruthy();
  });
});
