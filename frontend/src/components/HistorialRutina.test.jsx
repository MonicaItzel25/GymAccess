// Pruebas del historial de versiones de una rutina (FR-015).

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HistorialRutina from './HistorialRutina';

vi.mock('../services/api', () => ({
  api: { listarVersionesRutina: vi.fn(), obtenerVersionRutina: vi.fn() },
}));

import { api } from '../services/api';

const routine = { id_rutina: 7, nombre: 'Fuerza' };
const versions = [
  { numero_version: 2, nombre: 'Fuerza', origen: 'modificacion', fecha_version: '2026-11-29T18:00:00.000Z' },
  { numero_version: 1, nombre: 'Base', origen: 'creacion', fecha_version: '2026-11-25T18:00:00.000Z' },
];

describe('Historial de una rutina', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('test_lista_las_versiones_con_su_motivo', async () => {
    api.listarVersionesRutina.mockResolvedValue(versions);

    render(<HistorialRutina routine={routine} onClose={() => {}} />);

    expect(await screen.findByText('Modificación')).toBeTruthy();
    expect(screen.getByText('Creación')).toBeTruthy();
    expect(api.listarVersionesRutina).toHaveBeenCalledWith(7);
  });

  it('test_muestra_la_composicion_de_la_version_elegida', async () => {
    api.listarVersionesRutina.mockResolvedValue(versions);
    api.obtenerVersionRutina.mockResolvedValue({
      ...versions[1],
      ejercicios: [{
        id_rutina_ejercicio: 3, orden: 1, nombre: 'Sentadilla', series: 4, repeticiones: 8,
        peso_recomendado: '20.00', descanso_segundos: null, instrucciones: null,
      }],
    });

    render(<HistorialRutina routine={routine} onClose={() => {}} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Ver versión 1' }));

    expect(await screen.findByText('Sentadilla')).toBeTruthy();
    expect(screen.getByText('20.00')).toBeTruthy();
    expect(screen.getAllByText('—')).toHaveLength(2);
    expect(api.obtenerVersionRutina).toHaveBeenCalledWith(7, 1);
  });

  it('test_muestra_el_error_del_servidor', async () => {
    api.listarVersionesRutina.mockRejectedValue(new Error('No tienes una asignación vigente con este cliente'));

    render(<HistorialRutina routine={routine} onClose={() => {}} />);

    expect((await screen.findByRole('alert')).textContent).toContain('asignación vigente');
  });

  it('test_permite_cerrar_el_historial', async () => {
    api.listarVersionesRutina.mockResolvedValue([]);
    const onClose = vi.fn();

    render(<HistorialRutina routine={routine} onClose={onClose} />);
    expect(await screen.findByText('Esta rutina no tiene versiones registradas.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar historial' }));

    expect(onClose).toHaveBeenCalled();
  });
});
