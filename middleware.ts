import { NextRequest, NextResponse } from 'next/server';
import { DEFAULT_LOCALE, isValidLocale, LOCALE_COOKIE_NAME } from './lib/i18n/config';

const PUBLIC_FILE_REGEX = /\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|json|txt)$/i;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/api') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/assets') ||
    PUBLIC_FILE_REGEX.test(pathname)
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const firstSegment = segments[0];

  if (isValidLocale(firstSegment)) {
    const response = NextResponse.next();
    response.cookies.set(LOCALE_COOKIE_NAME, firstSegment, {
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const preferredLocale = isValidLocale(cookieLocale) ? cookieLocale : DEFAULT_LOCALE;

  const targetUrl = request.nextUrl.clone();
  targetUrl.pathname =
    pathname === '/' ? `/${preferredLocale}` : `/${preferredLocale}${pathname}`;

  return NextResponse.redirect(targetUrl);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
