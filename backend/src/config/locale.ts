import type { Request } from 'express';

export type Locale = 'en' | 'es';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'es'];
export const DEFAULT_LOCALE: Locale = 'en';

export function normalizeLocale(value?: string | null): Locale | null {
  if (!value || typeof value !== 'string') {
    return null;
  }

  const base = value.trim().toLowerCase().split(/[-_]/)[0];
  if (base === 'en' || base === 'es') {
    return base;
  }

  return null;
}

export function getConfiguredLocale(): Locale {
  return normalizeLocale(process.env.APP_LOCALE) ?? DEFAULT_LOCALE;
}

export function resolveRequestLocale(
  req?: Pick<Request, 'header' | 'query'> & { locale?: Locale }
): Locale {
  if (req?.locale && SUPPORTED_LOCALES.includes(req.locale)) {
    return req.locale;
  }

  const headerLocale =
    typeof req?.header === 'function' ? normalizeLocale(req.header('x-locale')) : null;
  if (headerLocale) {
    return headerLocale;
  }

  const queryLang = typeof req?.query?.lang === 'string' ? normalizeLocale(req.query.lang) : null;
  if (queryLang) {
    return queryLang;
  }

  return getConfiguredLocale();
}
