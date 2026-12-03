// pages/Reportes.test.jsx
// Pantalla de reportes (US-S4-05 a US-S4-07): filtros, resumen, estado vacío,
// errores y descarga con los mismos criterios de la consulta.

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import Reportes from './Reportes';

vi.mock('../services/api', () => ({
  api: {
    listarClientes: vi.fn(), listarTiposMembresia: vi.fn(),
    obtenerReporte: vi.fn(), descargarReporte: vi.fn(),
  },
}));

import { api } from '../services/api';

const PAGOS = {
  titulo: 'Reporte de pagos',
  columnas: [
    { clave: 'cliente', titulo: 'Cliente', formato: 'texto', vacio: '—' },
    { clave: 'monto', titulo: 'Monto', formato: 'dinero', vacio: '—' },
  ],
  resultados: [{ cliente: 'Ana Ruiz', monto: 100 }],
  totales_por_estado: { pagado: 100, pendiente: 0, cancelado: 0 },
  conteos: { total: 1 },
};

const cambiar = (etiqueta, value) =>
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value } });
const consultar = () => fireEvent.click(screen.getByRole('button', { name: 'Consultar' }));

describe('Pantalla de reportes', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 10, 30, 12));
    vi.resetAllMocks();
    api.listarClientes.mockResolvedValue([{ id_cliente: 4, nombre: 'Ana', apellido: 'Ruiz' }]);
    api.listarTiposMembresia.mockResolvedValue([{ id_tipo_membresia: 2, nombre: 'Mensual' }]);
    api.obtenerReporte.mockResolvedValue(PAGOS);
  });

  afterEach(() => { vi.useRealTimers(); });

  it('test_consulta_el_mes_en_curso_y_separa_los_importes', async () => {
    render(<Reportes />);
    consultar();

    const tabla = await screen.findByRole('table');
    expect(tabla.textContent).toContain('$100.00');
    const resumen = document.querySelector('.resumen-reporte').textContent;
    expect(resumen).toContain('Pagado$100.00');
    expect(resumen).toContain('Pendiente$0.00');
    expect(api.obtenerReporte).toHaveBeenCalledWith(
      'financieros/pagos', { desde: '2026-11-01', hasta: '2026-11-30' }
    );
  });

  it('test_la_descarga_usa_los_criterios_consultados', async () => {
    api.descargarReporte.mockResolvedValue();
    render(<Reportes />);
    await screen.findByRole('option', { name: 'Ana Ruiz' });
    cambiar('Cliente', '4');
    consultar();

    fireEvent.click(await screen.findByRole('button', { name: 'Descargar PDF' }));

    expect(api.descargarReporte).toHaveBeenCalledWith(
      'financieros/pagos', { desde: '2026-11-01', hasta: '2026-11-30', cliente: '4' }, 'pdf'
    );
    await screen.findByRole('button', { name: 'Descargar PDF' });
  });

  it.each([
    ['adeudos', 'financieros/adeudos', {}],
    ['clientes', 'operativos/clientes', { desde: '2026-11-01', hasta: '2026-11-30' }],
    ['membresias', 'operativos/membresias', { desde: '2026-11-01', hasta: '2026-11-30' }],
    ['accesos', 'operativos/accesos', { desde: '2026-11-01', hasta: '2026-11-30' }],
  ])('test_el_reporte_%s_se_descarga_en_pdf', async (reporte, ruta, filtros) => {
    api.descargarReporte.mockResolvedValue();
    render(<Reportes />);
    cambiar('Reporte', reporte);
    consultar();

    fireEvent.click(await screen.findByRole('button', { name: 'Descargar PDF' }));

    expect(api.descargarReporte).toHaveBeenCalledWith(ruta, filtros, 'pdf');
    expect(screen.queryByRole('button', { name: 'Descargar Word' })).toBeNull();
  });

  it('test_cambiar_un_filtro_descarta_el_resultado_y_la_descarga', async () => {
    render(<Reportes />);
    consultar();
    await screen.findByRole('table');

    cambiar('Estado', 'pagado');

    expect(screen.queryByRole('table')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Descargar PDF' })).toBeNull();
  });

  it('test_adeudos_no_pide_periodo', async () => {
    render(<Reportes />);
    cambiar('Reporte', 'adeudos');

    expect(screen.queryByLabelText('Desde')).toBeNull();
    consultar();
    await screen.findByRole('table');
    expect(api.obtenerReporte).toHaveBeenCalledWith('financieros/adeudos', {});
  });

  it('test_muestra_el_estado_vacio_y_los_conteos', async () => {
    api.obtenerReporte.mockResolvedValue({
      titulo: 'Reporte de accesos', columnas: [], resultados: [],
      conteos: { total: 0, por_resultado: { autorizado: 0, rechazado: 0 } },
    });
    render(<Reportes />);
    cambiar('Reporte', 'accesos');
    consultar();

    expect(await screen.findByText('No hay resultados para los criterios seleccionados.')).toBeTruthy();
    expect(within(document.querySelector('.resumen-reporte')).getByText('Rechazado')).toBeTruthy();
  });

  it('test_muestra_el_error_del_servidor', async () => {
    api.obtenerReporte.mockRejectedValue(
      new Error('La fecha inicial no puede ser posterior a la final')
    );
    render(<Reportes />);
    consultar();

    expect((await screen.findByRole('alert')).textContent).toContain('no puede ser posterior');
    expect(screen.queryByRole('table')).toBeNull();
  });
});
