// Pruebas del inicio del administrador: bienvenida, indicadores, gráfica y
// listas, con datos reales de la API.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import InicioAdmin from './InicioAdmin';

vi.mock('../services/api', () => ({
  api: { obtenerDashboard: vi.fn(), listarAccesos: vi.fn(), listarMembresias: vi.fn() },
}));

import { api } from '../services/api';

const DASHBOARD = {
  clientes: { activos: 4, totales: 6 },
  membresias: { porVencer: 1 },
  pagos: { ingresos: 1500, adeudosPendientes: 200 },
};
const acceso = (id, fecha, extra = {}) => ({
  id_acceso: id, fecha, hora: '10:00:00', resultado: 'autorizado', ...extra,
});
const membresia = (id, nombre, fin, estado = 'activa') => ({
  id_membresia: id, cliente_nombre: nombre, cliente_apellido: 'Ruiz',
  tipo_nombre: 'Mensual', fecha_fin: fin, estado,
});

const pintar = () => render(<MemoryRouter><InicioAdmin nombre="Ana" /></MemoryRouter>);
const tarjeta = (titulo) => screen.getByRole('heading', { name: titulo }).closest('article');
const panel = (titulo) => screen.getByRole('region', { name: titulo });

describe('Inicio del administrador', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 30, 12));
    vi.resetAllMocks();
    api.obtenerDashboard.mockResolvedValue(DASHBOARD);
    api.listarAccesos.mockResolvedValue([
      acceso(3, '2026-11-30T06:00:00.000Z', { cliente_nombre: 'Luis', cliente_apellido: 'Paz' }),
      acceso(2, '2026-11-02', { resultado: 'rechazado' }),
      acceso(1, '2026-10-15'),
    ]);
    api.listarMembresias.mockResolvedValue([
      membresia(1, 'Ana', '2026-12-04'),
      membresia(2, 'Lejana', '2026-12-20'),
      membresia(3, 'Cancelada', '2026-12-02', 'cancelada'),
    ]);
  });

  afterEach(() => { vi.useRealTimers(); });

  it('test_saluda_con_la_fecha_de_hoy', async () => {
    pintar();

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Hola, Ana');
    expect(screen.getByText('Lunes, 30 de noviembre de 2026')).toBeTruthy();
    await screen.findByRole('heading', { name: 'Clientes activos' });
  });

  it('test_muestra_los_cuatro_indicadores_con_sus_enlaces', async () => {
    pintar();
    await screen.findByRole('heading', { name: 'Clientes activos' });

    expect(tarjeta('Clientes activos').textContent).toContain('4');
    expect(tarjeta('Membresías por vencer').textContent).toContain('1');
    expect(tarjeta('Ingresos del mes').textContent).toContain('$1,500.00');
    expect(tarjeta('Ingresos del mes').textContent).toContain('Adeudos: $200.00');
    expect(tarjeta('Accesos de hoy').querySelector('.valor').textContent).toBe('1');
    expect(within(tarjeta('Accesos de hoy')).getByRole('link').getAttribute('href')).toBe('/accesos');
  });

  it('test_la_grafica_cuenta_los_accesos_de_seis_meses', async () => {
    pintar();
    await screen.findByRole('list', { name: 'Accesos por mes' });

    const barras = within(screen.getByRole('list', { name: 'Accesos por mes' }))
      .getAllByRole('listitem');
    expect(barras).toHaveLength(6);
    expect(barras.map((b) => b.title)).toEqual([
      'junio de 2026: 0 accesos', 'julio de 2026: 0 accesos', 'agosto de 2026: 0 accesos',
      'septiembre de 2026: 0 accesos', 'octubre de 2026: 1 accesos', 'noviembre de 2026: 2 accesos',
    ]);
  });

  it('test_lista_ultimos_accesos_y_solo_membresias_que_vencen_pronto', async () => {
    pintar();
    await screen.findByRole('heading', { name: 'Clientes activos' });

    expect(panel('Últimos accesos').textContent).toContain('Luis Paz');
    expect(panel('Últimos accesos').textContent).toContain('No identificado');
    const vencen = panel('Membresías próximas a vencer').textContent;
    expect(vencen).toContain('Ana Ruiz');
    expect(vencen).not.toContain('Lejana');
    expect(vencen).not.toContain('Cancelada');
  });

  it('test_sin_registros_muestra_ceros_y_estados_vacios', async () => {
    api.obtenerDashboard.mockResolvedValue({
      clientes: { activos: 0, totales: 0 },
      membresias: { porVencer: 0 },
      pagos: { ingresos: 0, adeudosPendientes: 0 },
    });
    api.listarAccesos.mockResolvedValue([]);
    api.listarMembresias.mockResolvedValue([]);
    pintar();
    await screen.findByRole('heading', { name: 'Clientes activos' });

    for (const valor of document.querySelectorAll('.valor')) {
      expect(valor.textContent).toMatch(/^0$|^\$0\.00$/);
    }
    expect(screen.getByText('Aún no hay accesos registrados.')).toBeTruthy();
    expect(screen.getByText('No hay membresías por vencer en los próximos 7 días.')).toBeTruthy();
  });

  it('test_un_error_se_muestra_sin_cifras_y_permite_reintentar', async () => {
    api.obtenerDashboard.mockRejectedValueOnce(new Error('Sin conexión'));
    pintar();

    expect((await screen.findByRole('alert')).textContent).toContain('Sin conexión');
    expect(screen.queryByRole('article')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(await screen.findByRole('heading', { name: 'Clientes activos' })).toBeTruthy();
  });
});
