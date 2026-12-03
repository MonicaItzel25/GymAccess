// Pruebas de los gráficos del dashboard administrativo.

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnillosIndicadores, BarraSegmentada, BarrasCategorias } from './GraficosDashboard';

describe('Anillos de indicadores', () => {
  const items = [
    { etiqueta: 'Clientes activos', color: '#f05a24', detalle: '9 de 12', porcentaje: 75 },
    { etiqueta: 'Accesos autorizados', color: '#fbbf24', detalle: '0 de 0', porcentaje: 0 },
  ];

  it('test_muestra_la_leyenda_con_el_porcentaje_de_cada_anillo', () => {
    render(<AnillosIndicadores titulo="Indicadores clave" items={items} />);

    expect(screen.getByRole('region', { name: 'Indicadores clave' }).textContent).toContain('9 de 12');
    expect(screen.getByText('75%')).toBeTruthy();
    expect(screen.getByText('0%')).toBeTruthy();
  });

  it('test_un_anillo_en_cero_no_dibuja_trazo', () => {
    const { container } = render(<AnillosIndicadores titulo="Indicadores clave" items={items} />);

    expect(container.querySelectorAll('.anillo-progreso')).toHaveLength(2);
    expect(container.querySelectorAll('.anillo-progreso.vacio')).toHaveLength(1);
  });
});

describe('Barra segmentada', () => {
  it('test_reparte_los_segmentos_y_muestra_porcentajes', () => {
    const { container } = render(
      <BarraSegmentada
        etiqueta="Estado"
        segmentos={[
          { etiqueta: 'Vigentes', valor: 3, color: '#0f0' },
          { etiqueta: 'Vencidas', valor: 1, color: '#f00' },
        ]}
      />
    );

    expect(screen.getByRole('img', { name: 'Estado' })).toBeTruthy();
    expect(container.querySelectorAll('.segmentada-barra span')).toHaveLength(2);
    expect(container.textContent).toContain('75%');
    expect(container.textContent).toContain('25%');
  });

  it('test_sin_datos_no_dibuja_segmentos_ni_porcentajes', () => {
    const { container } = render(
      <BarraSegmentada etiqueta="Estado" segmentos={[{ etiqueta: 'Vigentes', valor: 0, color: '#0f0' }]} />
    );

    expect(container.querySelectorAll('.segmentada-barra span')).toHaveLength(0);
    expect(container.textContent).not.toContain('%');
  });
});

describe('Barras por categoría', () => {
  it('test_marca_el_valor_mas_alto_y_escala_las_alturas', () => {
    const { container } = render(
      <BarrasCategorias
        titulo="Carga"
        items={[
          { clave: 1, etiqueta: 'Ana', valor: 2 },
          { clave: 2, etiqueta: 'Luis', valor: 4 },
        ]}
      />
    );

    expect(container.querySelector('li.pico').title).toBe('Luis: 4');
    const alturas = [...container.querySelectorAll('.barra-columna span')].map((b) => b.style.height);
    expect(alturas).toEqual(['50%', '100%']);
  });
});
