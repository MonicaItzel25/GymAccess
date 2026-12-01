// Configuración segura de producción (Sprint 6): variables críticas,
// encabezados, origen cruzado, errores y límite de solicitudes.

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';
import { checkEnvironment } from '../../src/config/environment.js';
import { rateLimit } from '../../src/middlewares/security.js';
import { vaciarTablas, cerrarPool } from '../helpers/baseDatos.js';

const LOCAL = { JWT_SECRET: 'secreto-local' };
const PRODUCTION = {
  DB_SSL: 'true', DB_HOST: 'servidor', DB_USER: 'usuario', DB_PASSWORD: 'clave-privada',
  DB_NAME: 'gym_db', JWT_SECRET: 'x'.repeat(44),
};

describe('Seguridad de producción', () => {
  beforeAll(async () => { await vaciarTablas(); });
  afterAll(async () => { await cerrarPool(); });

  it('test_en_local_solo_exige_el_secreto_de_sesion', () => {
    expect(() => checkEnvironment(LOCAL)).not.toThrow();
    expect(() => checkEnvironment({})).toThrow('JWT_SECRET');
  });

  it.each(['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME', 'JWT_SECRET'])(
    'test_en_produccion_no_arranca_sin_%s_y_no_muestra_valores', (name) => {
      const env = { ...PRODUCTION, [name]: '' };

      expect(() => checkEnvironment(env)).toThrow(name);
      try { checkEnvironment(env); } catch (error) {
        expect(error.message).not.toContain('clave-privada');
      }
    }
  );

  it.each([
    ['corto', 'abc123'],
    ['de_ejemplo', 'cambia_este_valor_por_un_secreto_largo_y_aleatorio'],
  ])('test_en_produccion_rechaza_un_secreto_%s', (_caso, secret) => {
    expect(() => checkEnvironment({ ...PRODUCTION, JWT_SECRET: secret })).toThrow('JWT_SECRET');
  });

  it('test_acepta_la_configuracion_completa_de_produccion', () => {
    expect(() => checkEnvironment(PRODUCTION)).not.toThrow();
    expect(() => checkEnvironment({ ...PRODUCTION, DB_SSL: undefined, SERVE_FRONTEND: 'true' }))
      .not.toThrow();
  });

  it('test_envia_las_protecciones_web_y_oculta_la_tecnologia', async () => {
    const r = await request(crearApp()).get('/api/health');

    expect(r.headers).toMatchObject({
      'x-content-type-options': 'nosniff',
      'x-frame-options': 'DENY',
      'referrer-policy': 'no-referrer',
      'permissions-policy': 'camera=(self), microphone=(), geolocation=()',
      'content-security-policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
    });
    expect(r.headers).not.toHaveProperty('x-powered-by');
    expect(r.headers).not.toHaveProperty('strict-transport-security');
  });

  it('test_en_produccion_exige_conexion_cifrada_en_visitas_futuras', async () => {
    const r = await request(crearApp({ production: true })).get('/api/health');

    expect(r.headers['strict-transport-security']).toBe('max-age=31536000; includeSubDomains');
  });

  it('test_no_autoriza_a_otros_origenes', async () => {
    const r = await request(crearApp()).options('/api/auth/login')
      .set('Origin', 'https://otro-sitio.example')
      .set('Access-Control-Request-Method', 'POST');

    expect(r.headers).not.toHaveProperty('access-control-allow-origin');
  });

  it('test_un_cuerpo_mal_formado_no_expone_detalles_internos', async () => {
    const r = await request(crearApp()).post('/api/auth/login')
      .set('Content-Type', 'application/json').send('{"correo":');

    expect(r.status).toBe(400);
    expect(r.body).toEqual({ ok: false, message: 'La solicitud no es válida' });
  });

  it('test_limita_los_intentos_por_direccion_y_se_recupera', async () => {
    let now = 0;
    const app = crearApp({ production: true, now: () => now });
    const intento = (ip) => request(app).post('/api/auth/login')
      .set('CF-Connecting-IP', ip).send({ correo: 'nadie@prueba.com', password: 'Incorrecta1' });

    const respuestas = [];
    for (let i = 0; i < 21; i += 1) respuestas.push(await intento('203.0.113.7'));

    expect(respuestas.slice(0, 20).every((r) => r.status !== 429)).toBe(true);
    expect(respuestas[20].status).toBe(429);
    expect(Number(respuestas[20].headers['retry-after'])).toBeGreaterThan(0);
    expect(respuestas[20].body).toEqual({
      ok: false, message: 'Demasiadas solicitudes; espera un momento',
    });
    expect((await intento('203.0.113.8')).status).not.toBe(429);

    now += 61000;
    expect((await intento('203.0.113.7')).status).not.toBe(429);
  });

  it('test_fuera_de_produccion_no_limita', async () => {
    const app = crearApp();
    let ultima;
    for (let i = 0; i < 25; i += 1) {
      ultima = await request(app).post('/api/auth/login')
        .send({ correo: 'nadie@prueba.com', password: 'Incorrecta1' });
    }
    expect(ultima.status).not.toBe(429);
  });

  it('test_el_limitador_olvida_las_ventanas_vencidas', () => {
    let now = 0;
    const limiter = rateLimit({ max: 1, windowMs: 1000, now: () => now });
    for (let i = 0; i < 50; i += 1) {
      limiter({ headers: {}, ip: `ip-${i}` }, { set() {} }, () => {});
    }
    now = 5000;
    limiter({ headers: {}, ip: 'nueva' }, { set() {} }, () => {});

    expect(limiter.size()).toBe(1);
  });
});
