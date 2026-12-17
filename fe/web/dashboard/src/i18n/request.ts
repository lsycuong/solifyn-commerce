import {getRequestConfig} from 'next-intl/server';
import {routing} from './routing';
import {cookies} from 'next/headers';

// Robust deep merge utility for next-intl messages with conflict resolution
function deepMerge(target: any, ...sources: any[]): any {
  if (!sources.length) return target;
  const source = sources.shift();

  if (source !== undefined && source !== null) {
    for (const key in source) {
      if (Object.prototype.hasOwnProperty.call(source, key)) {
        if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
          // If target is primitive or doesn't exist, initialize as empty object to avoid type errors
          if (!target[key] || typeof target[key] !== 'object') {
            target[key] = {};
          }
          deepMerge(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
    }
  }

  return deepMerge(target, ...sources);
}

export default getRequestConfig(async ({requestLocale}) => {
  // This typically corresponds to the `[locale]` segment
  let locale = await requestLocale;

  // Fallback to cookie if [locale] segment is missing (common with localePrefix: 'never')
  if (!locale) {
    const cookieStore = await cookies();
    locale = cookieStore.get('NEXT_LOCALE')?.value;
  }

  // Ensure that a valid locale is used
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale;
  }

  const [common, transactions, sales, settings, customers, products, checkout] = await Promise.all([
    import(`../../messages/${locale}/common.json`),
    import(`../../messages/${locale}/transactions.json`),
    import(`../../messages/${locale}/sales.json`),
    import(`../../messages/${locale}/settings.json`),
    import(`../../messages/${locale}/customers.json`),
    import(`../../messages/${locale}/products.json`),
    import(`../../messages/${locale}/checkout.json`),
  ]);

  return {
    locale,
    messages: deepMerge(
      {},
      common.default,
      transactions.default,
      sales.default,
      settings.default,
      customers.default,
      products.default,
      checkout.default
    )
  };
});
