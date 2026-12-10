export {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  LOCALE_STORAGE_KEY,
  getActiveLocale,
  setActiveLocale,
  normalizeLocale,
  type Locale,
} from './config';
export type { FrontendMessages } from './types';
export { LocaleProvider, getFrontendMessages, useLocale } from './LocaleContext';
