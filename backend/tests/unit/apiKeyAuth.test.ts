import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { apiKeyAuth } from '../../src/middleware/apiKeyAuth';

describe('API Key Authentication Middleware (apiKeyAuth)', () => {
  const originalEnv = process.env.API_KEY;
  const originalLocale = process.env.APP_LOCALE;
  const TEST_API_KEY = 'test_secret_api_key_123';

  beforeEach(() => {
    process.env.API_KEY = TEST_API_KEY;
    delete process.env.APP_LOCALE;
  });

  afterEach(() => {
    process.env.API_KEY = originalEnv;
    if (originalLocale === undefined) {
      delete process.env.APP_LOCALE;
    } else {
      process.env.APP_LOCALE = originalLocale;
    }
  });

  function mockRequestResponse(options: {
    method?: string;
    headers?: Record<string, string>;
  }) {
    const headers = options.headers || {};
    const req = {
      method: options.method || 'GET',
      header: vi.fn((name: string) => headers[name.toLowerCase()]),
    } as unknown as Request;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn().mockReturnThis(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    return { req, res, next };
  }

  it('allows OPTIONS preflight requests without checking API key', () => {
    const { req, res, next } = mockRequestResponse({ method: 'OPTIONS' });

    apiKeyAuth(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('responds with 500 when API_KEY is not configured on the server', () => {
    delete process.env.API_KEY;
    const { req, res, next } = mockRequestResponse({
      headers: { 'x-api-key': TEST_API_KEY },
    });

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: true,
        message: expect.stringMatching(/Server security configuration error/i),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('responds with 401 in English by default when x-api-key and Authorization are missing', () => {
    const { req, res, next } = mockRequestResponse({
      headers: {},
    });

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: true,
        message: expect.stringMatching(/Unauthorized access/i),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('responds with 401 in English by default when x-api-key is invalid', () => {
    const { req, res, next } = mockRequestResponse({
      headers: { 'x-api-key': 'invalid_key' },
    });

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: true,
        message: expect.stringMatching(/missing or invalid/i),
      })
    );
    expect(next).not.toHaveBeenCalled();
  });

  it('responds with 401 in Spanish when APP_LOCALE=es or x-locale: es header is sent', () => {
    process.env.APP_LOCALE = 'es';
    const { req, res, next } = mockRequestResponse({
      headers: { 'x-api-key': 'invalid_key' },
    });

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: true,
        message: expect.stringMatching(/Acceso no autorizado/i),
      })
    );
    expect(next).not.toHaveBeenCalled();

    delete process.env.APP_LOCALE;
    const override = mockRequestResponse({
      headers: { 'x-locale': 'es' },
    });
    apiKeyAuth(override.req, override.res, override.next);
    expect(override.res.json).toHaveBeenCalledWith(
      expect.objectContaining({
        error: true,
        message: expect.stringMatching(/Acceso no autorizado/i),
      })
    );
  });

  it('calls next() when a valid x-api-key header is provided', () => {
    const { req, res, next } = mockRequestResponse({
      headers: { 'x-api-key': TEST_API_KEY },
    });

    apiKeyAuth(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('calls next() when a valid Authorization Bearer token is provided', () => {
    const { req, res, next } = mockRequestResponse({
      headers: { authorization: `Bearer ${TEST_API_KEY}` },
    });

    apiKeyAuth(req, res, next);

    expect(next).toHaveBeenCalledOnce();
    expect(res.status).not.toHaveBeenCalled();
  });

  it('responds with 401 when the Authorization Bearer token is invalid', () => {
    const { req, res, next } = mockRequestResponse({
      headers: { authorization: 'Bearer wrong_key' },
    });

    apiKeyAuth(req, res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});

