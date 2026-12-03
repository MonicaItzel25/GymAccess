import { describe, it, expect, vi } from 'vitest';
import { registrarServiceWorker, estaInstalada } from './pwa';

const navegadorConSw = () => ({ serviceWorker: { register: vi.fn(() => Promise.resolve()) } });

describe('Registro del service worker', () => {
  it('test_no_se_registra_fuera_de_produccion', () => {
    const navegador = navegadorConSw();

    expect(registrarServiceWorker({ produccion: false, navegador, ventana: window })).toBe(false);
    expect(navegador.serviceWorker.register).not.toHaveBeenCalled();
  });

  it('test_no_falla_en_navegadores_sin_service_worker', () => {
    expect(registrarServiceWorker({ produccion: true, navegador: {}, ventana: window })).toBe(false);
  });

  it('test_registra_sw_js_cuando_la_pagina_ya_cargo', () => {
    const navegador = navegadorConSw();
    const ventana = { document: { readyState: 'complete' }, addEventListener: vi.fn() };

    expect(registrarServiceWorker({ produccion: true, navegador, ventana })).toBe(true);
    expect(navegador.serviceWorker.register).toHaveBeenCalledWith('/sw.js');
    expect(ventana.addEventListener).not.toHaveBeenCalled();
  });

  it('test_espera_a_la_carga_de_la_pagina_y_no_rompe_si_el_registro_falla', async () => {
    const navegador = { serviceWorker: { register: vi.fn(() => Promise.reject(new Error('x'))) } };
    const ventana = { document: { readyState: 'loading' }, addEventListener: vi.fn((_t, fn) => fn()) };

    registrarServiceWorker({ produccion: true, navegador, ventana });
    await Promise.resolve();

    expect(ventana.addEventListener).toHaveBeenCalledWith('load', expect.any(Function), { once: true });
    expect(navegador.serviceWorker.register).toHaveBeenCalledWith('/sw.js');
  });
});

describe('Aplicación instalada', () => {
  it('test_detecta_el_modo_de_aplicacion_independiente', () => {
    expect(estaInstalada({ matchMedia: () => ({ matches: true }) })).toBe(true);
    expect(estaInstalada({ matchMedia: () => ({ matches: false }), navigator: {} })).toBe(false);
    expect(estaInstalada({ navigator: { standalone: true } })).toBe(true);
  });
});
