import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Biterno — Modern Digital Asset & Fiat Instant Exchange',
  description:
    'Bilingual Persian RTL and English LTR instant exchange platform with reference markets, currency converter, and configurable user dashboard.',
  openGraph: {
    title: 'Biterno — Modern Digital Asset & Fiat Instant Exchange',
    description:
      'Bilingual Persian RTL and English LTR instant exchange platform with reference markets, currency converter, and configurable user dashboard.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Biterno — Modern Digital Asset & Fiat Instant Exchange',
    description:
      'Bilingual Persian RTL and English LTR instant exchange platform with reference markets, currency converter, and configurable user dashboard.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Vazirmatn:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-brand-bg text-brand-text font-body antialiased selection:bg-brand-lime selection:text-brand-on-lime"
      >
        {children}
      </body>
    </html>
  );
}
