import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../src/app';

describe('HTTP Integration Tests (Endpoints and Middleware)', () => {
  const API_KEY = process.env.API_KEY || 'mining_secret_key_2026';

  describe('GET /health (Health Diagnostics)', () => {
    it('responds with HTTP 200 without requiring x-api-key header', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('status', 'healthy');
      expect(response.body).toHaveProperty('services');
      expect(response.body.services).toHaveProperty('database', 'connected');
    });
  });

  describe('CORS and Preflight OPTIONS on /api/equipos', () => {
    it('responds with HTTP 204 for OPTIONS preflight requests without requiring an API key', async () => {
      const response = await request(app)
        .options('/api/equipos')
        .set('Origin', 'http://localhost:5173')
        .set('Access-Control-Request-Method', 'GET')
        .set('Access-Control-Request-Headers', 'x-api-key, Content-Type');

      expect(response.status).toBe(204);
      expect(response.headers['access-control-allow-origin']).toBeDefined();
    });
  });

  describe('API Localization (EN by default, ES via x-locale)', () => {
    it('responds to GET / in English by default and in Spanish with x-locale: es', async () => {
      const enResponse = await request(app).get('/');
      expect(enResponse.status).toBe(200);
      expect(enResponse.body).toMatchObject({
        name: 'Mining Equipment Registry API',
        locale: 'en',
      });

      const esResponse = await request(app).get('/').set('x-locale', 'es');
      expect(esResponse.status).toBe(200);
      expect(esResponse.body).toMatchObject({
        name: 'API de Registro de Equipos Mineros',
        locale: 'en',
      });
    });

    it('localizes 404 responses based on the resolved locale', async () => {
      const enResponse = await request(app).get('/unknown-route');
      expect(enResponse.status).toBe(404);
      expect(enResponse.body.message).toBe('Route not found: GET /unknown-route');

      const esResponse = await request(app).get('/unknown-route').set('x-locale', 'es');
      expect(esResponse.status).toBe(404);
      expect(esResponse.body.message).toBe('Ruta no encontrada: GET /unknown-route');
    });
  });

  describe('Route Protection on /api/equipos', () => {
    it('rejects with HTTP 401 in English by default when x-api-key header is missing', async () => {
      const response = await request(app).get('/api/equipos');
      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: true,
        message: expect.stringMatching(/Unauthorized access/i),
        details: null,
      });
    });

    it('rejects with HTTP 401 in Spanish when x-locale: es header is sent', async () => {
      const response = await request(app)
        .get('/api/equipos')
        .set('x-locale', 'es');
      expect(response.status).toBe(401);
      expect(response.body).toEqual({
        error: true,
        message: expect.stringMatching(/Acceso no autorizado/i),
        details: null,
      });
    });

    it('rejects with HTTP 401 when the API key is incorrect', async () => {
      const response = await request(app)
        .get('/api/equipos')
        .set('x-api-key', 'wrong_key');

      expect(response.status).toBe(401);
      expect(response.body).toHaveProperty('error', true);
    });

    it('responds with HTTP 200 when a valid x-api-key is sent', async () => {
      const response = await request(app)
        .get('/api/equipos')
        .set('x-api-key', API_KEY);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);
      // Validate dynamic contract attributes
      const firstEquipment = response.body[0];
      expect(firstEquipment).toHaveProperty('codigo');
      expect(firstEquipment).toHaveProperty('tipo');
      expect(firstEquipment).toHaveProperty('horometro');
      expect(firstEquipment).toHaveProperty('horas_en_ciclo');
      expect(firstEquipment).toHaveProperty('requiere_mantenimiento');
      expect(firstEquipment).toHaveProperty('alerta_preventiva');
    });

    it('responds with HTTP 200 when a valid Authorization Bearer token is sent', async () => {
      const response = await request(app)
        .get('/api/equipos')
        .set('Authorization', `Bearer ${API_KEY}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
    });
  });
});

