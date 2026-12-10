import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import type { Request } from 'express';
import {
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  getConfiguredLocale,
  normalizeLocale,
  resolveRequestLocale,
  getMessages,
} from '../../src/i18n';

describe('Backend Localization Config & i18n', () => {
  const originalLocale = process.env.APP_LOCALE;

  beforeEach(() => {
    delete process.env.APP_LOCALE;
  });

  afterEach(() => {
    if (originalLocale === undefined) {
      delete process.env.APP_LOCALE;
    } else {
      process.env.APP_LOCALE = originalLocale;
    }
  });

  it('defaults to EN when APP_LOCALE is not configured', () => {
    expect(DEFAULT_LOCALE).toBe('en');
    expect(SUPPORTED_LOCALES).toEqual(['en', 'es']);
    expect(getConfiguredLocale()).toBe('en');
  });

  it('normalizes supported locale variants and rejects unsupported ones', () => {
    expect(normalizeLocale('en')).toBe('en');
    expect(normalizeLocale('EN-US')).toBe('en');
    expect(normalizeLocale('es')).toBe('es');
    expect(normalizeLocale('es_ES')).toBe('es');
    expect(normalizeLocale('fr')).toBeNull();
    expect(normalizeLocale('')).toBeNull();
    expect(normalizeLocale(undefined)).toBeNull();
  });

  it('reads APP_LOCALE from environment and falls back to EN if invalid', () => {
    process.env.APP_LOCALE = 'es';
    expect(getConfiguredLocale()).toBe('es');

    process.env.APP_LOCALE = 'pt-BR';
    expect(getConfiguredLocale()).toBe('en');
  });

  it('resolves request locale from x-locale header, query lang, or server config', () => {
    const mockReq = (headers: Record<string, string> = {}, query: Record<string, string> = {}) =>
      ({
        header: (name: string) => headers[name.toLowerCase()],
        query,
      }) as unknown as Request;

    expect(resolveRequestLocale(mockReq())).toBe('en');
    expect(resolveRequestLocale(mockReq({ 'x-locale': 'es' }))).toBe('es');
    expect(resolveRequestLocale(mockReq({}, { lang: 'es' }))).toBe('es');

    process.env.APP_LOCALE = 'es';
    expect(resolveRequestLocale(mockReq())).toBe('es');
    expect(resolveRequestLocale(mockReq({ 'x-locale': 'en' }))).toBe('en');
  });

  it('returns English and Spanish message catalogs', () => {
    expect(getMessages('en').app.apiName).toBe('Mining Equipment Registry API');
    expect(getMessages('es').app.apiName).toBe('API de Registro de Equipos Mineros');
    expect(getMessages('en').equipment.notFound(42)).toBe('Equipment with ID 42 not found');
    expect(getMessages('es').equipment.notFound(42)).toBe('Equipo con ID 42 no encontrado');
  });
});
