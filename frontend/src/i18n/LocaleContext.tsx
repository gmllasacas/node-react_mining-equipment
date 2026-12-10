import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INTL_LOCALE_MAP,
  getInitialLocale,
  setActiveLocale,
  type Locale,
} from './config';
import { en } from './en';
import { es } from './es';
import type { FrontendMessages } from './types';

const translations: Record<Locale, FrontendMessages> = {
  en,
  es,
};

export function getFrontendMessages(locale: Locale): FrontendMessages {
  return translations[locale] ?? translations.en;
}

interface LocaleContextValue {
  locale: Locale;
  intlLocale: string;
  messages: FrontendMessages;
  setLocale: (nextLocale: Locale) => void;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatDateTime: (isoDate: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);

export const LocaleProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const initial = getInitialLocale();
    setActiveLocale(initial);
    return initial;
  });

  const setLocale = useCallback((nextLocale: Locale) => {
    setActiveLocale(nextLocale);
    setLocaleState(nextLocale);
  }, []);

  const messages = useMemo(() => getFrontendMessages(locale), [locale]);
  const intlLocale = INTL_LOCALE_MAP[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = messages.meta.title;
  }, [locale, messages.meta.title]);

  const formatNumber = useCallback(
    (value: number, options?: Intl.NumberFormatOptions) => {
      return value.toLocaleString(intlLocale, options);
    },
    [intlLocale]
  );

  const formatDateTime = useCallback(
    (isoDate: string) => {
      return new Date(isoDate).toLocaleString(intlLocale, {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    },
    [intlLocale]
  );

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale,
      intlLocale,
      messages,
      setLocale,
      formatNumber,
      formatDateTime,
    }),
    [locale, intlLocale, messages, setLocale, formatNumber, formatDateTime]
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
};

export function useLocale(): LocaleContextValue {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
}
