import type { Request } from 'express';
import { getConfiguredLocale, resolveRequestLocale, type Locale } from '../config/locale';
import { en } from './en';
import { es } from './es';
import type { Messages } from './types';

const translations: Record<Locale, Messages> = {
  en,
  es,
};

export function getMessages(locale: Locale = getConfiguredLocale()): Messages {
  return translations[locale] ?? translations.en;
}

export function getRequestMessages(
  req?: Pick<Request, 'header' | 'query'> & { locale?: Locale }
): Messages {
  return getMessages(resolveRequestLocale(req));
}

export type { Locale, Messages };
export { DEFAULT_LOCALE, SUPPORTED_LOCALES, getConfiguredLocale, normalizeLocale, resolveRequestLocale } from '../config/locale';
