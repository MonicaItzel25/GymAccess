// pages/Notificaciones.test.jsx
// Pantalla de notificaciones (US-S4-03 y US-S4-04): consulta, filtros por rol,
// atención y errores.

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Notificaciones from './Notificaciones';

vi.mock('../services/api', () => ({
  api: { listarNotificaciones: vi.fn(), atenderNotificacion: vi.fn() },
}));
const sesion = { usuario: { rol: 'administrador' } };
vi.mock('../context/AuthContext', () => ({ useAuth: () => sesion }));

import { api } from '../services/api';

const AVISO = {
  id_notificacion: 7, tipo: 'membresia_por_vencer', estado: 'pendiente',
  descripcion: 'La membresía de Ana Ruiz vence el 2026-12-12',
  fecha_generacion: '2026-12-10T12:00:00.000Z', cliente_nombre: 'Ana', cliente_apellido: 'Ruiz',
};

const opciones = (nombre) => within(screen.getByLabelText(nombre))
  .getAllByRole('option').map((o) => o.textContent);

describe('Pantalla de notificaciones', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    sesion.usuario = { rol: 'administrador' };
    api.listarNotificaciones.mockResolvedValue([AVISO]);
  });

  it('test_consulta_las_pendientes_y_muestra_sus_datos', async () => {
    render(<Notificaciones />);

    const tabla = await screen.findByRole('table');
    expect(tabla.textContent).toContain('Ana Ruiz');
    expect(tabla.textContent).toContain('Pendiente');
    expect(api.listarNotificaciones).toHaveBeenCalledWith({ tipo: '', estado: 'pendiente' });
    expect(opciones('Tipo')).toContain('Acceso rechazado');
  });

  it('test_la_recepcion_no_puede_filtrar_por_accesos_rechazados', async () => {
    sesion.usuario = { rol: 'recepcionista' };
    render(<Notificaciones />);
    await screen.findByRole('table');

    expect(opciones('Tipo')).toEqual(['Todos', 'Membresía por vencer', 'Membresía vencida']);
  });

  it('test_filtrar_vuelve_a_consultar_y_muestra_el_estado_vacio', async () => {
    render(<Notificaciones />);
    await screen.findByRole('table');
    api.listarNotificaciones.mockResolvedValue([]);

    fireEvent.change(screen.getByLabelText('Estado'), { target: { value: 'atendida' } });

    expect(await screen.findByText('No hay notificaciones con estos filtros.')).toBeTruthy();
    expect(api.listarNotificaciones).toHaveBeenLastCalledWith({ tipo: '', estado: 'atendida' });
  });

  it('test_marcar_atendida_actualiza_la_lista_y_confirma', async () => {
    api.atenderNotificacion.mockResolvedValue({});
    render(<Notificaciones />);
    await screen.findByRole('table');
    api.listarNotificaciones.mockResolvedValue([]);

    fireEvent.click(screen.getByRole('button', { name: 'Marcar atendida' }));

    expect((await screen.findByRole('status')).textContent).toBe('Notificación marcada como atendida');
    expect(api.atenderNotificacion).toHaveBeenCalledWith(7);
  });

  it('test_un_conflicto_se_explica_sin_confirmar_exito', async () => {
    api.atenderNotificacion.mockRejectedValue(new Error('La notificación ya no está pendiente'));
    render(<Notificaciones />);
    await screen.findByRole('table');

    fireEvent.click(screen.getByRole('button', { name: 'Marcar atendida' }));

    expect((await screen.findByRole('alert')).textContent).toContain('ya no está pendiente');
    expect(screen.queryByRole('status')).toBeNull();
  });
});
