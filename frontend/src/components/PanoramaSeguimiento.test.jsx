// Pruebas del panorama visual de objetivos y progreso del entrenador.

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import PanoramaSeguimiento from './PanoramaSeguimiento';

const HOY = '2026-12-03';
const objetivo = (id, meta, estado, fecha = '2026-12-10') => ({
  id_objetivo: id, meta, estado, fecha_objetivo: fecha, unidad: 'kg',
});
const progreso = (id, fecha, valor, idObjetivo = null) => ({
  id_progreso: id, id_objetivo: idObjetivo, fecha, valor_numerico: valor, avance: null,
});

const pintar = (objetivos, progresos) => render(
  <PanoramaSeguimiento objetivos={objetivos} progresos={progresos} hoy={HOY} />
);

describe('Panorama de seguimiento', () => {
  it('test_muestra_las_pildoras_con_activos_primero_y_su_plazo', () => {
    pintar([
      objetivo(1, 'Meta cerrada', 'cerrado'),
      objetivo(2, 'Meta alcanzada', 'alcanzado'),
      objetivo(3, 'Meta activa', 'activo', '2026-12-08'),
    ], []);

    const lista = within(screen.getByRole('list', { name: 'Objetivos del cliente' })).getAllByRole('listitem');
    expect(lista.map((li) => li.querySelector('.pildora-meta').textContent))
      .toEqual(['Meta activa', 'Meta alcanzada', 'Meta cerrada']);
    expect(lista[0].textContent).toContain('En 5 días');
    expect(lista[1].textContent).toContain('Alcanzado');
  });

  it('test_calcula_el_cumplimiento_con_los_objetivos_alcanzados', () => {
    pintar([objetivo(1, 'A', 'alcanzado'), objetivo(2, 'B', 'activo'), objetivo(3, 'C', 'activo'), objetivo(4, 'D', 'cerrado')], []);

    expect(screen.getByText('1 de 4 objetivos alcanzados')).toBeTruthy();
    expect(document.querySelector('.orbita-centro').textContent).toContain('25');
    expect(document.querySelectorAll('.orbita-nodo')).toHaveLength(4);
  });

  it('test_indica_los_plazos_vencidos_y_el_dia_de_hoy', () => {
    pintar([
      objetivo(1, 'Hoy', 'activo', '2026-12-03'),
      objetivo(2, 'Vencido', 'activo', '2026-12-01'),
    ], []);

    const textos = [...document.querySelectorAll('.pildora-plazo')].map((n) => n.textContent);
    expect(textos).toContain('Vence hoy');
    expect(textos).toContain('Venció hace 2 días');
  });

  it('test_las_barras_usan_solo_valores_numericos_y_resaltan_el_mayor', () => {
    pintar([objetivo(1, 'Bajar peso', 'activo')], [
      progreso(1, '2026-11-01', 10, 1),
      progreso(2, '2026-11-08', 25, 1),
      progreso(3, '2026-11-15', null, 1),
      progreso(4, '2026-11-22', 20, 1),
    ]);

    const barras = within(screen.getByRole('list', { name: 'Valores numéricos del progreso' })).getAllByRole('listitem');
    expect(barras.map((b) => b.title)).toEqual(['2026-11-01: 10', '2026-11-08: 25', '2026-11-22: 20']);
    expect(document.querySelector('.panorama-barras li.pico').title).toBe('2026-11-08: 25');
    expect(document.querySelector('.barras-objetivo').textContent).toBe('Bajar peso (kg)');
  });

  it('test_las_barras_no_mezclan_valores_de_objetivos_distintos', () => {
    pintar([objetivo(1, 'Peso', 'activo'), objetivo(2, 'Distancia', 'activo')], [
      progreso(1, '2026-11-01', 80, 1),
      progreso(2, '2026-11-08', 3, 2),
      progreso(3, '2026-11-15', 4, 2),
    ]);

    const barras = within(screen.getByRole('list', { name: 'Valores numéricos del progreso' })).getAllByRole('listitem');
    expect(barras.map((b) => b.title)).toEqual(['2026-11-08: 3', '2026-11-15: 4']);
    expect(document.querySelector('.barras-objetivo').textContent).toContain('Distancia');
  });

  it('test_la_linea_de_tiempo_marca_el_ultimo_registro', () => {
    pintar([], [progreso(1, '2026-11-01', 1), progreso(2, '2026-11-20', 2)]);

    const nodos = within(screen.getByRole('list', { name: 'Línea de tiempo del progreso' })).getAllByRole('listitem');
    expect(nodos).toHaveLength(2);
    expect(nodos[1].className).toContain('actual');
    expect(nodos[1].textContent).toContain('11-20');
  });

  it('test_sin_datos_muestra_estados_vacios', () => {
    pintar([], []);

    expect(screen.getByText('Aún no hay objetivos para mostrar.')).toBeTruthy();
    expect(screen.getByText('Aún no hay valores numéricos registrados.')).toBeTruthy();
    expect(screen.getByText('Aún no hay registros en la línea de tiempo.')).toBeTruthy();
    expect(screen.getByText('Aún no hay objetivos que orbiten.')).toBeTruthy();
  });
});
