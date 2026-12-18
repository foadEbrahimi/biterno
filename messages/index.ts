import { commonFa } from './fa/common';
import { homeFa } from './fa/home';
import { marketsFa } from './fa/markets';
import { exchangeFa } from './fa/exchange';
import { dashboardFa } from './fa/dashboard';
import { authFa } from './fa/auth';
import { downloadFa } from './fa/download';
import { brandFa } from './fa/brand';

import { commonEn } from './en/common';
import { homeEn } from './en/home';
import { marketsEn } from './en/markets';
import { exchangeEn } from './en/exchange';
import { dashboardEn } from './en/dashboard';
import { authEn } from './en/auth';
import { downloadEn } from './en/download';
import { brandEn } from './en/brand';

type Widen<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer U)[]
        ? readonly Widen<U>[]
        : T extends object
          ? { readonly [K in keyof T]: Widen<T[K]> }
          : T;

export const faDictionary = {
  common: commonFa,
  home: homeFa,
  markets: marketsFa,
  exchange: exchangeFa,
  dashboard: dashboardFa,
  auth: authFa,
  download: downloadFa,
  brand: brandFa,
};

export type Dictionary = Widen<typeof faDictionary>;

export const enDictionary: Dictionary = {
  common: commonEn,
  home: homeEn,
  markets: marketsEn,
  exchange: exchangeEn,
  dashboard: dashboardEn,
  auth: authEn,
  download: downloadEn,
  brand: brandEn,
};

export const dictionaries: Record<'fa' | 'en', Dictionary> = {
  fa: faDictionary,
  en: enDictionary,
};
