# Bilingual Localization (`fa-IR` RTL & `en-US` LTR)

- **URL Strategy**: Explicit locale prefixing (`/fa/...` and `/en/...`) enforced by `middleware.ts` with `biterno_locale` cookie persistence.
- **Directionality**: `fa` renders `dir="rtl" lang="fa"`; `en` renders `dir="ltr" lang="en"`. `LocaleDocumentSync` keeps `<html>` synchronized on client navigation, and `LanguageSwitcher` preserves route and query parameters when switching languages.
- **Dictionaries**: Modular domain files under `messages/fa/` and `messages/en/` combined with a widened `Dictionary` type in `messages/index.ts`.
- **Financial Numerals**: Numeric figures, rates, and tickers use `dir="ltr"` with `font-mono tabular-nums` to avoid bidirectional text ordering distortion.
