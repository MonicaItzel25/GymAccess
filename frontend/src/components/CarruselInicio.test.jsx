// Pruebas del carrusel de anuncios de la pantalla de inicio.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import CarruselInicio, { SLIDES, INTERVAL_MS } from './CarruselInicio';

const activeTitle = () => document.querySelector('.diapositiva.activa strong').textContent;
const advance = () => act(() => { vi.advanceTimersByTime(INTERVAL_MS); });

describe('Carrusel de inicio', () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('test_avanza_solo_y_vuelve_al_principio', () => {
    render(<CarruselInicio />);
    const seen = [activeTitle()];
    for (let i = 0; i < SLIDES.length; i += 1) {
      advance();
      seen.push(activeTitle());
    }

    expect(seen).toEqual([...SLIDES.map((s) => s.title), SLIDES[0].title]);
  });

  it('test_se_puede_pausar_y_reanudar', () => {
    render(<CarruselInicio />);
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    advance();
    expect(activeTitle()).toBe(SLIDES[0].title);

    fireEvent.click(screen.getByRole('button', { name: 'Reanudar' }));
    advance();
    expect(activeTitle()).toBe(SLIDES[1].title);
  });

  it('test_se_detiene_con_el_puntero_encima', () => {
    render(<CarruselInicio />);
    fireEvent.mouseEnter(screen.getByRole('region', { name: 'Anuncios del gimnasio' }));
    advance();

    expect(activeTitle()).toBe(SLIDES[0].title);
  });

  it('test_permite_elegir_un_anuncio', () => {
    render(<CarruselInicio />);
    fireEvent.click(screen.getByRole('button', { name: `Ver anuncio: ${SLIDES[2].title}` }));

    expect(activeTitle()).toBe(SLIDES[2].title);
  });

  it('test_no_avanza_si_se_pide_reducir_el_movimiento', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    render(<CarruselInicio />);
    advance();

    expect(activeTitle()).toBe(SLIDES[0].title);
    expect(screen.getByRole('button', { name: 'Reanudar' })).toBeTruthy();
  });
});
