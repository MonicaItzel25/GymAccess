// Pruebas de los componentes del dashboard del administrador: gráfica de área,
// calendario de asistencia y panel de progreso.

import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import GraficaAccesos from './GraficaAccesos';
import CalendarioAsistencia from './CalendarioAsistencia';
import PanelProgreso, { porcentaje } from './PanelProgreso';

const meses = (conteos) => conteos.map((count, i) => ({
  key: `2026-0${i + 1}`, label: `m${i + 1}`, name: `mes ${i + 1}`, count,
}));

describe('Gráfica de accesos', () => {
  it('test_lista_cada_mes_con_su_conteo_para_lectores_de_pantalla', () => {
    render(<GraficaAccesos months={meses([0, 2, 5, 1])} />);

    const items = within(screen.getByRole('list', { name: 'Accesos por mes' })).getAllByRole('listitem');
    expect(items.map((i) => i.title)).toEqual([
      'mes 1: 0 accesos', 'mes 2: 2 accesos', 'mes 3: 5 accesos', 'mes 4: 1 accesos',
    ]);
  });

  it('test_marca_el_mes_con_mas_accesos_como_pico', () => {
    const { container } = render(<GraficaAccesos months={meses([0, 2, 5, 1])} />);

    expect(container.querySelector('li.pico').title).toBe('mes 3: 5 accesos');
  });

  it('test_sin_accesos_no_marca_pico_y_dibuja_la_linea', () => {
    const { container } = render(<GraficaAccesos months={meses([0, 0, 0])} />);

    expect(container.querySelector('li.pico')).toBeNull();
    expect(container.querySelector('.grafica-linea').getAttribute('d')).toMatch(/^M /);
  });
});

describe('Calendario de asistencia', () => {
  const hoy = new Date(2026, 10, 30, 12); // noviembre de 2026: empieza en domingo

  it('test_marca_los_dias_con_accesos_autorizados_y_el_dia_actual', () => {
    const accesos = [
      { fecha: '2026-11-02', resultado: 'autorizado' },
      { fecha: '2026-11-02', resultado: 'autorizado' },
      { fecha: '2026-11-05', resultado: 'rechazado' },
      { fecha: '2026-10-15', resultado: 'autorizado' },
    ];
    const { container } = render(<CalendarioAsistencia now={hoy} accesses={accesos} />);

    expect(container.querySelectorAll('li.con-acceso')).toHaveLength(1);
    expect(container.querySelector('li.con-acceso').title).toBe('2: 2 accesos');
    expect(container.querySelector('li.solo-rechazo').textContent).toContain('5');
    expect(container.querySelector('li.hoy').textContent).toContain('30');
    expect(container.querySelectorAll('.calendario-dias li:not(.vacio)')).toHaveLength(30);
  });

  it('test_la_semana_empieza_en_lunes', () => {
    const { container } = render(<CalendarioAsistencia now={hoy} accesses={[]} />);

    // El 1 de noviembre de 2026 es domingo: seis huecos antes del primer día.
    expect(container.querySelectorAll('.calendario-dias li.vacio')).toHaveLength(6);
    expect(container.querySelector('.calendario-resumen').textContent).toContain('0 días');
  });
});

describe('Panel de progreso', () => {
  it('test_porcentaje_es_seguro_sin_base_de_calculo', () => {
    expect(porcentaje(3, 4)).toBe(75);
    expect(porcentaje(5, 0)).toBe(0);
    expect(porcentaje(9, 3)).toBe(100);
    expect(porcentaje(-2, 10)).toBe(0);
  });

  it('test_expone_cada_barra_como_progressbar_con_su_valor', () => {
    render(
      <PanelProgreso
        titulo="Progreso"
        items={[{ etiqueta: 'Clientes activos', texto: '3 de 4', porcentaje: 75, nota: 'Nota' }]}
      />
    );

    const barra = screen.getByRole('progressbar', { name: 'Clientes activos' });
    expect(barra.getAttribute('aria-valuenow')).toBe('75');
    expect(screen.getByText('3 de 4')).toBeTruthy();
  });
});
