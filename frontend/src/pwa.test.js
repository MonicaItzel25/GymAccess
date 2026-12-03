// Aplicación instalable (PWA): manifiesto, íconos, service worker y página sin
// conexión. El service worker se ejecuta en un entorno simulado.

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach } from 'vitest';

// Las pruebas se ejecutan desde la carpeta frontend.
const publico = (ruta) => resolve(process.cwd(), 'public', ruta);
const leer = (ruta) => readFileSync(publico(ruta), 'utf8');
const manifiesto = () => JSON.parse(leer('manifest.webmanifest'));

/** Ancho y alto de un PNG leídos de su encabezado. */
function medidasPng(ruta) {
  const datos = readFileSync(publico(ruta));
  expect(datos.subarray(1, 4).toString()).toBe('PNG');
  return [datos.readUInt32BE(16), datos.readUInt32BE(20)];
}

describe('Manifiesto de la aplicación', () => {
  it('test_declara_los_campos_para_poder_instalarse', () => {
    const m = manifiesto();

    expect(m).toMatchObject({
      short_name: 'GymAccess', start_url: '/', scope: '/', display: 'standalone', lang: 'es',
      background_color: '#0a0b0e', theme_color: '#0a0b0e',
    });
    expect(m.name).toContain('GymAccess');
  });

  it('test_los_iconos_existen_y_tienen_el_tamano_declarado', () => {
    const iconos = manifiesto().icons;

    expect(iconos.map((i) => i.purpose).sort()).toEqual(['any', 'any', 'maskable']);
    for (const icono of iconos) {
      const [ancho, alto] = medidasPng(icono.src.slice(1));
      expect(`${ancho}x${alto}`).toBe(icono.sizes);
    }
    expect(medidasPng('icons/apple-touch-icon.png')).toEqual([180, 180]);
  });

  it('test_los_accesos_directos_apuntan_a_rutas_de_la_aplicacion', () => {
    const rutas = manifiesto().shortcuts.map((a) => a.url);

    expect(rutas).toEqual(['/punto-acceso', '/autorizar-ingreso']);
  });

  it('test_el_html_enlaza_el_manifiesto_y_el_icono_tactil', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />');
    expect(html).toContain('rel="apple-touch-icon"');
    expect(html).toContain('name="theme-color"');
  });
});

describe('Página sin conexión', () => {
  it('test_explica_el_problema_en_espanol_y_permite_reintentar', () => {
    const html = leer('offline.html');

    expect(html).toContain('lang="es"');
    expect(html).toContain('Sin conexión');
    expect(html).toContain('location.reload()');
    expect(html).toContain('no se perdió ningún dato');
  });
});

describe('Service worker', () => {
  let oyentes;
  let almacen;
  let nombresCache;
  let red;

  /** Ejecuta sw.js con un `self`, una caché y una red simulados. */
  function cargar() {
    oyentes = {};
    almacen = new Map();
    nombresCache = new Set(['gymaccess-v0-estaticos', 'otra-cosa']);
    red = vi.fn(() => Promise.resolve({ ok: true, clone() { return this; }, texto: 'de la red' }));
    const yo = {
      addEventListener: (tipo, fn) => { oyentes[tipo] = fn; },
      location: { origin: 'https://gym.test' },
      skipWaiting: vi.fn(() => Promise.resolve()),
      clients: { claim: vi.fn(() => Promise.resolve()) },
    };
    const caches = {
      open: vi.fn(async (nombre) => {
        nombresCache.add(nombre);
        return {
          addAll: vi.fn(async (rutas) => rutas.forEach((r) => almacen.set(r, { texto: `precargado ${r}` }))),
          put: vi.fn(async (peticion, respuesta) => almacen.set(new URL(peticion.url).pathname, respuesta)),
        };
      }),
      match: vi.fn(async (peticion) => {
        const ruta = typeof peticion === 'string' ? peticion : new URL(peticion.url).pathname;
        return almacen.get(ruta);
      }),
      keys: vi.fn(async () => [...nombresCache]),
      delete: vi.fn(async (nombre) => nombresCache.delete(nombre)),
    };
    // eslint-disable-next-line no-new-func
    new Function('self', 'caches', 'fetch', 'URL', leer('sw.js'))(yo, caches, red, URL);
    return { yo, caches };
  }

  const peticion = (ruta, extra = {}) => ({
    method: 'GET', url: `https://gym.test${ruta}`, mode: 'cors', ...extra,
  });
  const evento = (request) => {
    const e = { request, respondWith: vi.fn(), waitUntil: vi.fn() };
    return e;
  };
  const lanzar = (request) => {
    const e = evento(request);
    oyentes.fetch(e);
    return e;
  };

  beforeEach(() => { cargar(); });

  it('test_al_instalar_precarga_lo_basico_y_toma_el_control', async () => {
    const { yo } = cargar();
    const e = evento(null);
    oyentes.install(e);
    await e.waitUntil.mock.calls[0][0];

    expect(almacen.has('/offline.html')).toBe(true);
    expect(almacen.has('/manifest.webmanifest')).toBe(true);
    expect(yo.skipWaiting).toHaveBeenCalled();
  });

  it('test_al_activar_borra_las_caches_de_versiones_anteriores', async () => {
    const { yo, caches } = cargar();
    nombresCache.add('gymaccess-v1-estaticos');
    const e = evento(null);
    oyentes.activate(e);
    await e.waitUntil.mock.calls[0][0];

    expect(caches.delete).toHaveBeenCalledWith('gymaccess-v0-estaticos');
    expect(caches.delete).toHaveBeenCalledWith('otra-cosa');
    expect(caches.delete).not.toHaveBeenCalledWith('gymaccess-v1-estaticos');
    expect(yo.clients.claim).toHaveBeenCalled();
  });

  it.each([
    ['la_api', '/api/clientes'],
    ['el_login', '/api/auth/login'],
    ['los_descriptores_faciales', '/api/acceso/intento'],
    ['la_raiz_de_la_api', '/api'],
  ])('test_nunca_intercepta_%s', (_n, ruta) => {
    const e = lanzar(peticion(ruta));

    expect(e.respondWith).not.toHaveBeenCalled();
  });

  it('test_ignora_las_escrituras_y_otros_origenes', () => {
    expect(lanzar(peticion('/assets/a.js', { method: 'POST' })).respondWith).not.toHaveBeenCalled();
    expect(lanzar({ method: 'GET', url: 'https://otro.test/assets/a.js', mode: 'cors' }).respondWith)
      .not.toHaveBeenCalled();
    expect(lanzar(peticion('/datos.json')).respondWith).not.toHaveBeenCalled();
  });

  it('test_sin_conexion_la_navegacion_muestra_la_pagina_de_aviso', async () => {
    almacen.set('/offline.html', { texto: 'pagina offline' });
    red.mockRejectedValue(new TypeError('sin red'));
    const e = lanzar(peticion('/clientes', { mode: 'navigate' }));

    expect(await e.respondWith.mock.calls[0][0]).toEqual({ texto: 'pagina offline' });
  });

  it('test_con_conexion_la_navegacion_va_a_la_red', async () => {
    const e = lanzar(peticion('/clientes', { mode: 'navigate' }));

    expect((await e.respondWith.mock.calls[0][0]).texto).toBe('de la red');
    expect(red).toHaveBeenCalledTimes(1);
  });

  it('test_los_estaticos_se_piden_una_vez_y_luego_salen_de_la_cache', async () => {
    const primera = lanzar(peticion('/assets/index-abc.js'));
    await primera.respondWith.mock.calls[0][0];
    await new Promise((resolver) => setTimeout(resolver, 0));
    const segunda = lanzar(peticion('/assets/index-abc.js'));
    const respuesta = await segunda.respondWith.mock.calls[0][0];

    expect(red).toHaveBeenCalledTimes(1);
    expect(respuesta.texto).toBe('de la red');
  });

  it('test_no_guarda_respuestas_con_error', async () => {
    red.mockResolvedValue({ ok: false, clone() { return this; } });
    const e = lanzar(peticion('/img/falta.png'));
    await e.respondWith.mock.calls[0][0];
    await new Promise((resolver) => setTimeout(resolver, 0));

    expect(almacen.has('/img/falta.png')).toBe(false);
  });
});
