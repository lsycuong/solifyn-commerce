import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const hostname = req.headers.get('host') || '';
  const { pathname } = req.nextUrl;
  const ref = req.nextUrl.searchParams.get('ref');

  // Bypass middleware for public embeds (zero auth, zero next-intl localization redirects)
  if (pathname.startsWith('/embed/')) {
    return NextResponse.next();
  }

  // Define root domain - handle potential port mismatch in dev
  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "localhost:3000";
  const baseHost = rootDomain.split(':')[0]; // e.g. "localhost"

  // Detect if we are on a subdomain
  const hostnameParts = hostname.split(':')[0].split('.');
  const baseHostParts = baseHost.split('.');

  let subdomain = null;
  if (hostnameParts.length > baseHostParts.length) {
    subdomain = hostnameParts[0];
  }

  const isMainDomain = !subdomain || subdomain === "" || subdomain === "www" || subdomain === "app" || hostname.startsWith(rootDomain);

  // Auth Check
  const isLive = req.cookies.get('solifyn_is_live')?.value !== 'false';
  const rawToken = req.cookies.get(isLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value;

  const isAuthPage = pathname.includes('/signin') ||
    pathname.includes('/signup') ||
    pathname.includes('/onboarding') ||
    pathname.includes('/auth') ||
    pathname.includes('/checkout') ||
    pathname.includes('/new');

  // Validate token with backend if present on main domain
  let isTokenValid = true;
  if (isMainDomain && rawToken) {
    const apiBaseUrl = (isLive ? process.env.NEXT_PUBLIC_API_URL_LIVE : process.env.NEXT_PUBLIC_API_URL_TEST) || 'http://localhost:8000';
    const baseUrl = apiBaseUrl.replace(/\/$/, '') + '/v1';
    try {
      const res = await fetch(`${baseUrl}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${rawToken}`
        },
        next: { revalidate: 0 }
      });
      if (res.status === 401 || res.status === 403) {
        isTokenValid = false;
      }
    } catch (err) {
      // Ignore network errors or backend downtime to avoid locking users out
    }
  }

  const token = isTokenValid ? rawToken : undefined;

  // If already authenticated and token is valid, block access to login/register and redirect to dashboard
  if (token && (pathname.includes('/signin') || pathname.includes('/signup'))) {
    url.pathname = '/';
    return NextResponse.redirect(url);
  }

  let response: NextResponse;

  if (!token && !isAuthPage && !pathname.includes('/_next') && !pathname.includes('/api')) {
    url.pathname = `/signin`; // Redirect to /signin directly
    response = NextResponse.redirect(url);
  } else {
    // Handle main domain requests (or no subdomain)
    if (isMainDomain) {
      response = intlMiddleware(req);
    } else {
      // Detect locale
      const locales = ['en', 'ar', 'de', 'es', 'fr', 'id', 'nl', 'pt-BR', 'sv', 'th', 'zh-CN', 'zh-HK'];
      const locale = locales.find(l => pathname.startsWith(`/${l}`)) || '';
      const pathWithoutLocale = locale ? pathname.replace(`/${locale}`, "") : pathname;

      // Check if we already have the subdomain in the internal path format
      const isInternalRewrite = pathWithoutLocale.startsWith(`/${subdomain}`);
      if (isInternalRewrite) {
        response = NextResponse.next();
      } else {
        // Rewrite to the storefront path: /[locale]/[subdomain]/path
        const finalLocale = (locale || '/en').replace('/', '');
        url.pathname = `/${finalLocale}/${subdomain}${pathWithoutLocale === '/' ? '' : pathWithoutLocale}`;
        response = NextResponse.rewrite(url);
      }
    }
  }

  // Set referral cookie if present
  if (ref) {
    response.cookies.set('solifyn_referrer', ref, {
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
    });
  }

  // Clear invalid cookies if the token was found to be invalid
  if (rawToken && !isTokenValid) {
    response.cookies.delete('solifyn_token_live');
    response.cookies.delete('solifyn_token_test');
    response.cookies.delete('solifyn_token');
    response.cookies.delete('solifyn_active_business_id_live');
    response.cookies.delete('solifyn_active_business_id_test');
    response.cookies.delete('solifyn_active_business_id');
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
};
