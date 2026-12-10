import type { TipoEquipo } from '../types';

export type Locale = 'en' | 'es';

export const SUPPORTED_LOCALES: readonly Locale[] = ['en', 'es'];
export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'mining_equipment_locale';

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

export function getEnvDefaultLocale(): Locale {
  return normalizeLocale(import.meta.env.VITE_APP_LOCALE) ?? DEFAULT_LOCALE;
}

let activeLocale: Locale | null = null;

export function getInitialLocale(): Locale {
  if (typeof window !== 'undefined') {
    try {
      const stored = normalizeLocale(window.localStorage.getItem(LOCALE_STORAGE_KEY));
      if (stored) {
        return stored;
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  return getEnvDefaultLocale();
}

export function getActiveLocale(): Locale {
  if (!activeLocale) {
    activeLocale = getInitialLocale();
  }
  return activeLocale;
}

export function setActiveLocale(locale: Locale): void {
  activeLocale = locale;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}

export const INTL_LOCALE_MAP: Record<Locale, string> = {
  en: 'en-US',
  es: 'es-ES',
};

export type { TipoEquipo };
