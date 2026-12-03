// Pruebas de las escenas animadas del carrusel de inicio de sesión.

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { EscenaHolograma, EscenaCorredor, EscenaRostro, ESCENAS } from './EscenasInicio';
import CarruselInicio, { SLIDES } from './CarruselInicio';

describe('Escenas animadas', () => {
  it('test_cada_escena_es_decorativa_y_oculta_a_lectores_de_pantalla', () => {
    for (const Escena of [EscenaHolograma, EscenaCorredor, EscenaRostro]) {
      const { container, unmount } = render(<Escena />);
      const svg = container.querySelector('svg.escena');

      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.querySelector('title, text')).toBeNull();
      unmount();
    }
  });

  it('test_el_holograma_tiene_cuerpo_zonas_paneles_y_barrido', () => {
    const { container } = render(<EscenaHolograma />);

    expect(container.querySelectorAll('.esc-panel')).toHaveLength(3);
    expect(container.querySelectorAll('.esc-zona')).toHaveLength(4);
    expect(container.querySelectorAll('.esc-barra')).toHaveLength(7);
    expect(container.querySelector('.esc-barrido-cuerpo')).not.toBeNull();
    expect(container.querySelector('clipPath#esc-h-cuerpo')).not.toBeNull();
  });

  it('test_el_corredor_tiene_miembros_articulados_y_particulas', () => {
    const { container } = render(<EscenaCorredor />);

    expect(container.querySelectorAll('.esc-miembro').length).toBeGreaterThanOrEqual(8);
    expect(container.querySelectorAll('.esc-particulas circle')).toHaveLength(34);
    expect(container.querySelectorAll('.esc-faceta').length).toBeGreaterThan(10);
  });

  it('test_las_particulas_son_las_mismas_en_cada_render', () => {
    const a = render(<EscenaCorredor />).container.querySelector('.esc-particulas').innerHTML;
    const b = render(<EscenaCorredor />).container.querySelector('.esc-particulas').innerHTML;

    expect(a).toBe(b);
  });

  it('test_el_rostro_tiene_malla_puntos_marco_y_escaner', () => {
    const { container } = render(<EscenaRostro />);

    expect(container.querySelectorAll('.esc-malla path').length).toBeGreaterThanOrEqual(15);
    expect(container.querySelectorAll('.esc-nodo').length).toBeGreaterThanOrEqual(20);
    expect(container.querySelector('.esc-esquinas')).not.toBeNull();
    expect(container.querySelector('.esc-barrido-rostro')).not.toBeNull();
  });

  it('test_los_identificadores_de_cada_escena_no_se_repiten', () => {
    const { container } = render(<><EscenaHolograma /><EscenaCorredor /><EscenaRostro /></>);
    const ids = [...container.querySelectorAll('[id]')].map((n) => n.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('test_el_carrusel_usa_escenas_en_tres_anuncios_y_conserva_la_imagen_del_cuarto', () => {
    const { container } = render(<CarruselInicio />);
    const figuras = [...container.querySelectorAll('.diapositiva')];

    expect(SLIDES.filter((s) => s.escena).map((s) => s.escena)).toEqual(Object.keys(ESCENAS));
    expect(figuras.slice(0, 3).every((f) => f.querySelector('svg.escena') && !f.querySelector('img'))).toBe(true);
    expect(figuras[3].querySelector('img').getAttribute('src')).toBe('/img/inicio/membresias.svg');
  });
});
