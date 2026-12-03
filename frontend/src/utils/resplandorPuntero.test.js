import { describe, it, expect, afterEach } from 'vitest';
import { activarResplandorPuntero } from './resplandorPuntero';

function simularPantalla({ reducir = false, puntero = true } = {}) {
  window.matchMedia = (texto) => ({
    matches: texto.includes('reduce') ? reducir : puntero,
  });
}

describe('Resplandor que sigue al puntero', () => {
  afterEach(() => {
    delete window.matchMedia;
    document.body.innerHTML = '';
  });

  it('test_publica_la_posicion_del_cursor_en_la_tarjeta', async () => {
    simularPantalla();
    document.body.innerHTML = '<div class="tarjeta"><span id="dentro">x</span></div>';
    const tarjeta = document.querySelector('.tarjeta');
    const desactivar = activarResplandorPuntero();

    document.getElementById('dentro').dispatchEvent(
      new MouseEvent('pointermove', { bubbles: true, clientX: 30, clientY: 12 })
    );
    await new Promise((resolver) => requestAnimationFrame(resolver));

    expect(tarjeta.style.getPropertyValue('--mx')).toBe('30px');
    expect(tarjeta.style.getPropertyValue('--my')).toBe('12px');
    desactivar();
  });

  it('test_no_se_activa_si_se_pide_reducir_el_movimiento', () => {
    simularPantalla({ reducir: true });
    document.body.innerHTML = '<div class="tarjeta"></div>';
    const tarjeta = document.querySelector('.tarjeta');
    activarResplandorPuntero();

    tarjeta.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 5, clientY: 5 }));

    expect(tarjeta.style.getPropertyValue('--mx')).toBe('');
  });

  it('test_no_se_activa_en_pantallas_tactiles', () => {
    simularPantalla({ puntero: false });
    document.body.innerHTML = '<div class="tarjeta"></div>';
    const tarjeta = document.querySelector('.tarjeta');
    activarResplandorPuntero();

    tarjeta.dispatchEvent(new MouseEvent('pointermove', { bubbles: true, clientX: 5, clientY: 5 }));

    expect(tarjeta.style.getPropertyValue('--mx')).toBe('');
  });
});
