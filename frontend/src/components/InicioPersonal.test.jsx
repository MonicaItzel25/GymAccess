// Pruebas del inicio de recepción y de entrenadores: acciones, indicadores,
// listas y calendario con datos reales de la API.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InicioPersonal from './InicioPersonal';

vi.mock('../services/api', () => ({
  api: { listarClientes: vi.fn(), listarAccesos: vi.fn(), listarPagos: vi.fn(), listarMembresias: vi.fn() },
}));

import { api } from '../services/api';

const acceso = (id, fecha, extra = {}) => ({
  id_acceso: id, fecha, hora: '10:00:00', resultado: 'autorizado', ...extra,
});

const pintar = (rol) => render(
  <MemoryRouter><InicioPersonal usuario={{ nombre: 'Luis', rol }} /></MemoryRouter>
);
const tarjeta = (titulo) => screen.getByRole('heading', { name: titulo }).closest('article');
const panel = (titulo) => screen.getByRole('region', { name: titulo });

describe('Inicio de recepción', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 30, 12));
    vi.resetAllMocks();
    api.listarClientes.mockResolvedValue([
      { id_cliente: 1, estado: 'activo' }, { id_cliente: 2, estado: 'activo' }, { id_cliente: 3, estado: 'inactivo' },
    ]);
    api.listarAccesos.mockResolvedValue([
      acceso(3, '2026-11-30T06:00:00.000Z', { cliente_nombre: 'Ana', cliente_apellido: 'Ruiz' }),
      acceso(2, '2026-11-02', { resultado: 'rechazado' }),
    ]);
    api.listarPagos.mockResolvedValue([
      { id_pago: 1, monto: '300.00', estado: 'pagado', fecha_pago: '2026-11-20T10:00:00', cliente_nombre: 'Ana', cliente_apellido: 'Ruiz' },
      { id_pago: 2, monto: '200.00', estado: 'pendiente', fecha_pago: '2026-11-21T10:00:00', cliente_nombre: 'Beto', cliente_apellido: 'Paz' },
    ]);
  });

  afterEach(() => { vi.useRealTimers(); });

  it('test_ofrece_las_acciones_rapidas_de_recepcion', async () => {
    pintar('recepcionista');
    await screen.findByRole('heading', { name: 'Clientes' });

    const acciones = within(screen.getByRole('navigation', { name: 'Acciones rápidas' })).getAllByRole('link');
    expect(acciones.map((a) => a.getAttribute('href'))).toEqual(['/autorizar-ingreso', '/pagos', '/clientes']);
  });

  it('test_calcula_los_indicadores_con_los_datos_reales', async () => {
    pintar('recepcionista');
    await screen.findByRole('heading', { name: 'Clientes' });

    expect(tarjeta('Clientes').textContent).toContain('3');
    expect(tarjeta('Clientes').textContent).toContain('2 activos');
    expect(tarjeta('Intentos de acceso').textContent).toContain('2');
    expect(tarjeta('Pagos registrados').textContent).toContain('Total $500.00');
    expect(tarjeta('Accesos de hoy').querySelector('.valor').textContent).toBe('1');
  });

  it('test_muestra_los_ultimos_pagos_y_el_progreso_de_cobro', async () => {
    pintar('recepcionista');
    await screen.findByRole('heading', { name: 'Clientes' });

    const pagos = panel('Últimos pagos').textContent;
    expect(pagos).toContain('Ana Ruiz');
    expect(pagos).toContain('$300.00');
    expect(screen.getByRole('progressbar', { name: 'Pagos cobrados' }).getAttribute('aria-valuenow')).toBe('50');
    expect(screen.getByRole('progressbar', { name: 'Clientes activos' }).getAttribute('aria-valuenow')).toBe('67');
  });

  it('test_incluye_perfil_y_calendario_de_asistencia', async () => {
    pintar('recepcionista');
    await screen.findByRole('heading', { name: 'Clientes' });

    expect(screen.getByRole('region', { name: 'Resumen de la cuenta' }).textContent).toContain('Recepcionista');
    expect(screen.getByRole('region', { name: 'Asistencia del mes' })).toBeTruthy();
  });

  it('test_un_error_se_muestra_sin_cifras_y_permite_reintentar', async () => {
    api.listarClientes.mockRejectedValueOnce(new Error('Sin conexión'));
    pintar('recepcionista');

    expect((await screen.findByRole('alert')).textContent).toContain('Sin conexión');
    expect(screen.queryByRole('article')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('heading', { name: 'Clientes' })).toBeTruthy();
  });
});

describe('Inicio de entrenadores', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 30, 12));
    vi.resetAllMocks();
    api.listarAccesos.mockResolvedValue([acceso(1, '2026-11-30T06:00:00.000Z')]);
    api.listarMembresias.mockResolvedValue([
      { id_membresia: 1, cliente_nombre: 'Ana', cliente_apellido: 'Ruiz', tipo_nombre: 'Mensual', fecha_fin: '2026-12-04', estado: 'activa' },
      { id_membresia: 2, cliente_nombre: 'Lejana', cliente_apellido: 'Paz', tipo_nombre: 'Mensual', fecha_fin: '2026-12-20', estado: 'activa' },
      { id_membresia: 3, cliente_nombre: 'Vieja', cliente_apellido: 'Gil', tipo_nombre: 'Mensual', fecha_fin: '2026-10-01', estado: 'vencida' },
    ]);
  });

  afterEach(() => { vi.useRealTimers(); });

  it('test_ofrece_las_acciones_rapidas_del_entrenador', async () => {
    pintar('entrenador');
    await screen.findByRole('heading', { name: 'Membresías' });

    const acciones = within(screen.getByRole('navigation', { name: 'Acciones rápidas' })).getAllByRole('link');
    expect(acciones.map((a) => a.getAttribute('href')))
      .toEqual(['/rutinas', '/objetivos-progreso', '/ejercicios', '/clientes']);
  });

  it('test_cuenta_las_membresias_y_las_que_vencen_pronto', async () => {
    pintar('entrenador');
    await screen.findByRole('heading', { name: 'Membresías' });

    expect(tarjeta('Membresías').textContent).toContain('3');
    expect(tarjeta('Membresías').textContent).toContain('2 activas');
    expect(tarjeta('Membresías por vencer').querySelector('.valor').textContent).toBe('1');
    const vencen = panel('Membresías próximas a vencer').textContent;
    expect(vencen).toContain('Ana Ruiz');
    expect(vencen).not.toContain('Lejana');
    expect(vencen).not.toContain('Vieja');
  });

  it('test_no_consulta_clientes_ni_pagos', async () => {
    pintar('entrenador');
    await screen.findByRole('heading', { name: 'Membresías' });

    expect(api.listarClientes).not.toHaveBeenCalled();
    expect(api.listarPagos).not.toHaveBeenCalled();
    expect(screen.getByRole('region', { name: 'Resumen de la cuenta' }).textContent).toContain('Entrenador');
  });

  it('test_sin_registros_muestra_ceros_y_estados_vacios', async () => {
    api.listarAccesos.mockResolvedValue([]);
    api.listarMembresias.mockResolvedValue([]);
    pintar('entrenador');
    await screen.findByRole('heading', { name: 'Membresías' });

    for (const valor of document.querySelectorAll('article .valor')) expect(valor.textContent).toBe('0');
    expect(screen.getByText('Aún no hay accesos registrados.')).toBeTruthy();
    expect(screen.getByText('No hay membresías por vencer en los próximos 7 días.')).toBeTruthy();
  });
});
