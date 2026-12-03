// La aplicación instalable (PWA) se entrega bien desde el backend: manifiesto,
// service worker, página sin conexión e íconos, sin reescribirlos a index.html.

import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { crearApp } from '../../src/app.js';

const publico = fileURLToPath(new URL('../../../frontend/public', import.meta.url));
const app = crearApp({ frontendDir: publico });

describe('Entrega de la aplicación instalable', () => {
  it('test_el_manifiesto_se_entrega_como_json_de_manifiesto', async () => {
    const r = await request(app).get('/manifest.webmanifest');

    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toMatch(/manifest\+json|application\/json/);
    expect(JSON.parse(r.text).short_name).toBe('GymAccess');
  });

  it('test_el_service_worker_se_entrega_como_javascript_y_se_revalida', async () => {
    const r = await request(app).get('/sw.js');

    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toMatch(/javascript/);
    expect(r.headers['cache-control']).toMatch(/max-age=0|no-cache/);
    expect(r.text).toContain("startsWith('/api/')");
  });

  it('test_la_pagina_sin_conexion_y_los_iconos_estan_disponibles', async () => {
    const pagina = await request(app).get('/offline.html');
    const icono = await request(app).get('/icons/icon-192.png');
    const maskable = await request(app).get('/icons/icon-maskable-512.png');

    expect(pagina.status).toBe(200);
    expect(pagina.headers['content-type']).toMatch(/html/);
    expect(icono.headers['content-type']).toBe('image/png');
    expect(maskable.status).toBe(200);
  });

  it('test_las_cabeceras_de_seguridad_acompanan_al_service_worker', async () => {
    const r = await request(app).get('/sw.js');

    expect(r.headers['x-content-type-options']).toBe('nosniff');
  });
});
